// Shared by the private pages at the edge (/stats and /workshops-signups):
// the lock, the 404, HTML escaping and the one look.

export interface PrivateEnv {
  ACCESS_AUD?: string;
  STATS_TOKEN?: string;
}

export const notFound = (): Response =>
  new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });

export const escape = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Constant-time-ish comparison so a wrong token cannot be guessed by timing. */
export const sameToken = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

export const authorised = (request: Request, env: PrivateEnv): boolean => {
  if (env.ACCESS_AUD && request.headers.get('cf-access-jwt-assertion')) return true;
  const token = env.STATS_TOKEN;
  if (!token) return false;
  const given = new URL(request.url).searchParams.get('k') ?? '';
  return given.length > 0 && sameToken(given, token);
};

export const PAGE_STYLE = `<style>
  :root { color-scheme: light dark;
    --bg:#f2f4f6; --panel:#fff; --ink:#1b2431; --soft:#5c6878; --rule:#dbe1e8; --accent:#6f8f1f; }
  @media (prefers-color-scheme: dark) {
    :root { --bg:#11161e; --panel:#1a222e; --ink:#e6ecf3; --soft:#97a4b4; --rule:#2c3745; --accent:#b4d04f; }
  }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  .wrap { max-width: 68rem; margin:0 auto; padding: 2rem 1rem 4rem; display:flex; flex-direction:column; gap:1.5rem; }
  header { display:flex; flex-wrap:wrap; gap:1rem; align-items:baseline; justify-content:space-between; }
  h1 { font-size:1.4rem; margin:0; letter-spacing:-0.01em; }
  h2 { font-size:0.78rem; text-transform:uppercase; letter-spacing:0.1em; color:var(--soft); margin:0 0 0.6rem; }
  nav { display:flex; gap:0.35rem; }
  nav a { padding:0.25rem 0.7rem; border:1px solid var(--rule); border-radius:999px; text-decoration:none; color:var(--soft); font-size:0.85rem; }
  nav a.on { background:var(--accent); border-color:var(--accent); color:#0d1117; font-weight:600; }
  .pulse { font-size:0.8rem; color:var(--soft); }
  .pulse.stale { color:#c0392b; font-weight:600; }
  @media (prefers-color-scheme: dark) { .pulse.stale { color:#ff6b5e; } }
  section { background:var(--panel); border:1px solid var(--rule); border-radius:12px; padding:1rem 1.1rem; }
  .grid { display:grid; gap:1rem; grid-template-columns:repeat(auto-fit, minmax(17rem, 1fr)); }
  .tiles { display:grid; gap:0.75rem; grid-template-columns:repeat(auto-fit, minmax(8rem,1fr)); }
  .tile b { display:block; font-size:1.6rem; font-variant-numeric:tabular-nums; }
  .tile span { color:var(--soft); font-size:0.8rem; }
  table { border-collapse:collapse; width:100%; font-size:0.9rem; }
  td { padding:0.3rem 0.4rem 0.3rem 0; border-bottom:1px solid var(--rule); vertical-align:middle; }
  td.label { max-width:16rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  td.num { text-align:right; font-variant-numeric:tabular-nums; width:5rem; }
  td.bar { width:45%; }
  td.bar span { display:block; height:8px; border-radius:4px; background:var(--accent); min-width:2px; }
  .scroll { overflow-x:auto; }
  .spark { display:flex; align-items:flex-end; gap:2px; height:90px; }
  .spark .day { flex:1; background:var(--accent); border-radius:2px 2px 0 0; min-width:3px; }
  .axis { display:flex; justify-content:space-between; color:var(--soft); font-size:0.75rem; margin:0.4rem 0 0; }
  .empty { color:var(--soft); margin:0; }
  .funnel { display:flex; flex-direction:column; gap:0.5rem; }
  .step { display:grid; grid-template-columns:11rem 1fr 4rem; gap:0.6rem; align-items:center; font-size:0.9rem; }
  .step .bar { height:22px; border-radius:5px; background:var(--accent); }
  .note { color:var(--soft); font-size:0.8rem; margin:0; }
  .downloads { color:var(--soft); font-size:0.85rem; margin:0.6rem 0 0; }
  .guides { display:flex; flex-direction:column; gap:1rem; }
  footer { color:var(--soft); font-size:0.8rem; }
</style>`;
