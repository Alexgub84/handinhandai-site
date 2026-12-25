/**
 * The local sign-up server: the built site under `wrangler pages dev`, a
 * throwaway local D1 and a stand-in for Sasha. Shared by
 * scripts/check-workshop-signup.mjs and tests/signup-flow.e2e.spec.ts.
 */

import assert from 'node:assert/strict';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer as createHttpServer, request } from 'node:http';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';

const WRANGLER = 'wrangler@4.176.2';
export const SECRET = 'local-intake-secret';
const run = promisify(execFile);

export const freePort = () =>
  new Promise((resolve) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

/** `site` is the folder holding dist/ and functions/. */
export function signupServer(site = process.cwd()) {
  const persist = mkdtempSync(join(tmpdir(), 'workshop-signup-'));
  let server;
  let log = '';
  // The server has its own process group, so it would outlive a killed parent.
  const kill = () => {
    if (server?.pid && server.exitCode === null) process.kill(-server.pid, 'SIGTERM');
  };
  process.once('exit', kill);

  // Not execFileSync: the stub runs in this process and must keep answering.
  async function d1(args, database = 'hih-registrations') {
    const { stdout } = await run(
      'npx',
      ['--yes', WRANGLER, 'd1', 'execute', database, '--local', '--persist-to', persist, ...args],
      { cwd: site, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    );
    return stdout;
  }

  async function stop() {
    if (!server?.pid || server.exitCode !== null) return;
    const gone = new Promise((resolve) => server.once('exit', resolve));
    kill();
    await gone;
  }

  return {
    d1,
    query: async (sql) => JSON.parse(await d1(['--json', '--command', sql]))[0].results,
    log: () => log,
    /** Resolves with the port once the functions answer. */
    async start(bindings) {
      const port = await freePort();
      server = spawn(
        'npx',
        [
          '--yes', WRANGLER, 'pages', 'dev', 'dist',
          '--port', String(port), '--inspector-port', String(await freePort()), '--persist-to', persist,
          '--binding', 'STATS_TOKEN=x', ...bindings,
        ],
        { cwd: site, detached: true, stdio: ['ignore', 'pipe', 'pipe'] },
      );
      server.stdout.on('data', (chunk) => (log += chunk));
      server.stderr.on('data', (chunk) => (log += chunk));

      for (let i = 0; ; i += 1) {
        assert.ok(i < 90 && server.exitCode === null, `wrangler pages dev did not start\n${log.slice(-3000)}`);
        await sleep(1000);
        const up = await fetch(`http://127.0.0.1:${port}/api/workshops/seats`).then((res) => res.ok, () => false);
        if (up) return port;
      }
    },
    stop,
    async close() {
      await stop();
      process.removeListener('exit', kill);
      rmSync(persist, { recursive: true, force: true });
    },
  };
}

/**
 * A local server standing in for Sasha; keeps what it was sent. It answers
 * `status` with `body`, or nothing at all while `status` is null. The places
 * address is answered with `places` and is not kept.
 *
 * @typedef {{ method?: string, path?: string, secret?: string | string[], answer?: string | string[], body: string }} Received
 * @typedef {{ received: Received[], status: number | null, body: string, places: object, url: string, close: () => void }} Stub
 * @returns {Promise<Stub>}
 */
export async function sashaStub() {
  const stub = /** @type {Stub} */ ({ received: [], status: 200, body: '', places: { version: 1, dates: [] } });
  const listener = createHttpServer((req, res) => {
    let text = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => (text += chunk));
    req.on('end', () => {
      if (req.method === 'GET' && req.url === '/api/public/workshop-places') {
        res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(stub.places));
        return;
      }
      stub.received.push({ method: req.method, path: req.url, secret: req.headers['x-intake-secret'], answer: req.headers['x-signup-answer'], body: text });
      if (stub.status !== null) res.writeHead(stub.status).end(stub.body);
    });
  });
  await new Promise((resolve) => listener.listen(0, '127.0.0.1', resolve));
  stub.url = `http://127.0.0.1:${listener.address().port}/intake`;
  stub.close = () => {
    listener.closeAllConnections();
    listener.close();
  };
  return stub;
}

/**
 * A copy of the site built with the given dates; the checkout is not touched.
 *
 * @param {object[]} evenings
 * @returns {string} the folder, for `signupServer`; the caller removes it
 */
export function buildFixtureSite(evenings) {
  const site = mkdtempSync(join(tmpdir(), 'signup-site-'));
  for (const part of ['src', 'functions', 'public', 'db', 'astro.config.mjs', 'tsconfig.json', 'package.json', 'wrangler.toml']) {
    cpSync(part, join(site, part), { recursive: true });
  }
  symlinkSync(join(process.cwd(), 'node_modules'), join(site, 'node_modules'));
  const file = join(site, 'src/data/workshop-dates.generated.ts');
  const data = readFileSync(file, 'utf8');
  const changed = data.replace(/(export const evenings: Evening\[\] = )\[[\s\S]*?\n\];/, (_, head) => `${head}${JSON.stringify(evenings)};`);
  if (changed === data) throw new Error('the dates were not found in src/data/workshop-dates.generated.ts');
  writeFileSync(file, changed);
  execFileSync('npx', ['astro', 'build'], { cwd: site, stdio: 'pipe' });
  return site;
}

/**
 * Stands where Cloudflare stands, in front of the server on `port`: the
 * functions see the live host (rows are `live`, as the pull and the private
 * list need) and the sender's address, which `x-sim-ip` changes. A foreign
 * Origin passes unchanged.
 *
 * @param {number} port
 * @returns {Promise<{ base: string, close: () => void }>}
 */
export async function startEdge(port) {
  let base = '';
  const edge = createHttpServer((req, res) => {
    const { 'x-sim-ip': ip = '203.0.113.7', ...given } = req.headers;
    const headers = { ...given, host: 'handinhandai.com', 'cf-connecting-ip': ip };
    if (headers.origin === base) headers.origin = 'https://handinhandai.com';
    const onward = request({ host: '127.0.0.1', port, method: req.method, path: req.url, headers }, (answer) => {
      res.writeHead(answer.statusCode, answer.headers);
      answer.pipe(res);
    });
    onward.on('error', () => res.writeHead(502).end());
    req.pipe(onward);
  });
  await new Promise((resolve) => edge.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${edge.address().port}`;
  return {
    base,
    close() {
      edge.closeAllConnections();
      edge.close();
    },
  };
}
