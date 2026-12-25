/**
 * The whole sign-up (issue #323): a browser fills in the form of the built site,
 * its real functions write a throwaway local D1, and a stub stands in for Sasha.
 * Nothing here answers for /api/workshops/*.
 */

import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer, request, type Server } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { SECRET, sashaStub, signupServer } from "../scripts/lib/signup-server.mjs";
import { israelDay } from "../functions/lib/registrations";
import { workshop, type Evening } from "../src/data/workshops";

// The shipped dates, while they give two open ones and a sold-out one still to
// come. After that the run builds a copy of the site with dates of its own.
const today = israelDay(Date.now());
const ahead = workshop.evenings.filter((e) => e.date > today);
const useShipped = ahead.filter((e) => !e.soldOut).length >= 2 && ahead.some((e) => e.soldOut);
const inDays = (days: number): string => israelDay(Date.now() + days * 24 * 60 * 60_000);
const evening = (days: number, soldOut: boolean): Evening => ({
  date: inDays(days), startTime: "17:00", endTime: "21:00", label: null, note: null, soldOut,
});
const evenings = useShipped ? ahead : [evening(7, true), evening(14, false), evening(21, false)];
const [first, second] = evenings.filter((e) => !e.soldOut).map((e) => e.date) as [string, string];
const soldOut = evenings.find((e) => e.soldOut)!.date;

/** A copy of the site built with the fixture dates; the checkout is not touched. */
function buildFixtureSite(): string {
  const site = mkdtempSync(join(tmpdir(), "signup-site-"));
  for (const part of ["src", "functions", "public", "db", "astro.config.mjs", "tsconfig.json", "package.json", "wrangler.toml"]) {
    cpSync(part, join(site, part), { recursive: true });
  }
  symlinkSync(join(process.cwd(), "node_modules"), join(site, "node_modules"));
  const file = join(site, "src/data/workshop-dates.generated.ts");
  const data = readFileSync(file, "utf8");
  const changed = data.replace(/(export const evenings: Evening\[\] = )\[[\s\S]*?\n\];/, (_, head: string) => `${head}${JSON.stringify(evenings)};`);
  if (changed === data) throw new Error("the dates were not found in src/data/workshop-dates.generated.ts");
  writeFileSync(file, changed);
  execFileSync("npx", ["astro", "build"], { cwd: site, stdio: "pipe" });
  return site;
}

let site: string | undefined;
let server: ReturnType<typeof signupServer>;
let stub: Awaited<ReturnType<typeof sashaStub>>;
let edge: Server;
let port: number;
let base: string;

/**
 * Stands where Cloudflare stands: the functions see the live host (rows are
 * `live`, as the pull and the private list need) and the sender's address. A
 * foreign Origin passes unchanged.
 */
async function startEdge(): Promise<string> {
  edge = createServer((req, res) => {
    const headers = { ...req.headers, host: "handinhandai.com", "cf-connecting-ip": "203.0.113.7" };
    if (headers.origin === base) headers.origin = "https://handinhandai.com";
    const onward = request({ host: "127.0.0.1", port, method: req.method, path: req.url, headers }, (answer) => {
      res.writeHead(answer.statusCode!, answer.headers);
      answer.pipe(res);
    });
    onward.on("error", () => res.writeHead(502).end());
    req.pipe(onward);
  });
  await new Promise<void>((resolve) => edge.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(edge.address() as { port: number }).port}`;
}

test.beforeAll(async () => {
  test.setTimeout(240_000);
  console.log(useShipped ? "dates: the shipped ones, dist/" : `dates: fixture ${soldOut} (sold out), ${first}, ${second}`);
  if (!useShipped) site = buildFixtureSite();
  server = signupServer(site);
  stub = await sashaStub();
  await server.d1(["--file", "db/registrations-schema.sql"]);
  await server.d1(["--file", "db/analytics-schema.sql"], "hih-analytics");
  // Every variable is passed, so a local .dev.vars cannot change the run.
  port = await server.start([
    "WORKSHOP_PAYMENT=", "ANALYTICS_SALT=local-salt", `SASHA_INTAKE_URL=${stub.url}`, `SASHA_INTAKE_SECRET=${SECRET}`,
    "SASHA_PLACES_CACHE_MS=0",
  ]);
  base = await startEdge();
});

test.afterAll(async () => {
  edge?.closeAllConnections();
  edge?.close();
  stub?.close();
  await server?.close();
  if (site) rmSync(site, { recursive: true, force: true });
});

test.beforeEach(async () => {
  await server.d1(["--command", "DELETE FROM registrations; DELETE FROM signup_attempts"]);
  stub.received.length = 0;
  stub.status = 200;
  stub.body = "";
  stub.places = { version: 1, dates: [] };
});

interface Row {
  id: string;
  date_id: string;
  name: string;
  phone: string;
  email: string;
  status: string;
  env: string;
  handoff: string;
  handoff_reason: string | null;
}
const rows = (): Promise<Row[]> => server.query("SELECT * FROM registrations ORDER BY rowid");

const person = { name: "Test Person", phone: "050-1234567", email: "test@example.com" };
type Person = typeof person;
const E164 = "+972501234567";

const form = (page: Page) => page.locator("form[data-ws-signup]");
const field = (page: Page, name: string) => page.locator(`form[data-ws-signup] [name="${name}"]`);
const error = (page: Page, name: string) => page.locator(`[data-track-section="workshop-signup-error-${name}"]`);
const success = (page: Page) => page.locator("[data-ws-success]");
const submit = (page: Page) => page.locator("form[data-ws-signup] button[type=submit]");

async function fillForm(page: Page, date = first, over: Partial<Person> = {}, consent = true): Promise<void> {
  const typed = { ...person, ...over };
  await page.goto(`${base}/workshops/`);
  await page.locator(`[data-ws-date="${date}"]`).click();
  await page.locator('[data-ws-place="card"]').click();
  for (const name of ["name", "phone", "email"] as const) await field(page, name).fill(typed[name]);
  if (consent) await field(page, "consent").check();
}

async function signUp(page: Page, date = first, over: Partial<Person> = {}): Promise<void> {
  await fillForm(page, date, over);
  await submit(page).click();
  await expect(success(page)).toBeVisible();
}

/** A post as the page's own script sends it, without the browser. */
function post(body: object, origin: string | null = base): Promise<Response> {
  return fetch(`${base}/api/workshops/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(origin === null ? {} : { Origin: origin }) },
    body: JSON.stringify({ ...person, dateId: first, consent: true, ...body }),
  });
}

/** wrangler colours its output. */
const logged = (): string => server.log().replace(/\u001b\[[0-9;]*m/g, "");

const received = (count: number) => expect.poll(() => stub.received.length, { timeout: 15_000 }).toBe(count);
/** The hand-off runs after the answer, so the rows are polled. */
const handoffs = (expected: string[]) =>
  expect.poll(async () => (await rows()).map((row) => row.handoff), { timeout: 30_000 }).toEqual(expected);

async function nothingSaved(): Promise<void> {
  expect(await rows()).toEqual([]);
  expect(stub.received).toEqual([]);
}

/** Keys and value types, nested: what Sasha's code depends on. */
const shape = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(shape)
    : typeof value === "object" && value !== null
      ? Object.fromEntries(Object.entries(value).sort().map(([key, inner]) => [key, shape(inner)]))
      : typeof value;
const fixture = (name: string): unknown => JSON.parse(readFileSync(`tests/fixtures/sasha/${name}.json`, "utf8"));

for (const [width, height] of [[1440, 900], [390, 844]] as const) {
  test(`(a) a sign-up at ${width}px is saved and handed to Sasha`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await fillForm(page);
    const day = await page.locator(`[data-ws-date="${first}"] b`).textContent();
    await submit(page).click();
    await expect(success(page)).toBeVisible();
    await expect(success(page)).toContainText(`קיבלתי את ההרשמה שלכם ל${day}.`);
    expect(await success(page).innerText()).not.toMatch(/שילמתם|שולם|תשלום|שמור|מובטח|שלחתי|נשלח/);

    await handoffs(["sent"]);
    const [row] = await rows();
    expect(row).toMatchObject({ date_id: first, name: person.name, phone: E164, email: person.email, status: "registered", env: "live" });
    await received(1);
    const [sent] = stub.received;
    expect(sent).toMatchObject({ method: "POST", path: "/intake", secret: SECRET, answer: "1" });
    const body: unknown = JSON.parse(sent!.body);
    expect(body).toStrictEqual({ signupId: row!.id, name: person.name, phone: E164, email: person.email, workshopDate: first, consent: true });
    expect(shape(body)).toEqual(shape(fixture("intake")));
  });
}

test("(b) the same person and date again: same success, one row, the same id to Sasha again", async ({ page }) => {
  await signUp(page);
  await handoffs(["sent"]);
  await signUp(page);
  await received(2);
  const saved = await rows();
  expect(saved).toHaveLength(1);
  expect(stub.received.map((call) => JSON.parse(call.body).signupId)).toEqual([saved[0]!.id, saved[0]!.id]);
});

test("(c) the same person, another date: a second row and hand-off", async ({ page }) => {
  await signUp(page, first);
  await signUp(page, second);
  await handoffs(["sent", "sent"]);
  expect((await rows()).map((row) => [row.phone, row.date_id])).toEqual([[E164, first], [E164, second]]);
  await received(2);
  expect(stub.received.map((call) => JSON.parse(call.body).workshopDate)).toEqual([first, second]);
});

test("(d) three ways of typing a phone number are one number", async ({ page }) => {
  // A repeat is matched on the stored number, so a different result would add a row.
  for (const phone of ["050-1234567", "0501234567", "+972 50 123 4567"]) await signUp(page, first, { phone });
  await handoffs(["sent"]);
  expect((await rows()).map((row) => row.phone)).toEqual([E164]);
  expect(stub.received.map((call) => JSON.parse(call.body).phone)).toEqual([E164, E164, E164]);
});

const REFUSED: [string, string, Partial<Person>, boolean][] = [
  ["a bad phone", "phone", { phone: "03-1234567" }, true],
  ["a missing name", "name", { name: "" }, true],
  ["no consent", "consent", {}, false],
];
for (const [what, name, over, consent] of REFUSED) {
  test(`(e) ${what}: the error is by the field and nothing is saved`, async ({ page }) => {
    await fillForm(page, first, over, consent);
    await submit(page).click();
    await expect(error(page, name)).toBeVisible();
    await expect(field(page, name)).toHaveAttribute("aria-invalid", "true");
    await expect(success(page)).toBeHidden();
    await nothingSaved();
  });
}

test("(f) a sold-out date cannot be chosen, and a direct post for it is refused", async ({ page }) => {
  await page.goto(`${base}/workshops/`);
  const radio = page.locator(`input[name="ws-evening"][value="${soldOut}"]`);
  await expect(radio).toBeDisabled();
  await page.locator(`[data-ws-date="${soldOut}"]`).click({ force: true });
  await expect(radio).not.toBeChecked();
  const res = await post({ dateId: soldOut });
  expect(res.status).toBe(400);
  expect(await res.json()).toMatchObject({ field: "dateId" });
  await nothingSaved();
});

test("(g) Sasha answers 500: she pulls the sign-up and acknowledges it", async ({ page }) => {
  stub.status = 500;
  await signUp(page);
  await received(1);
  const [row] = await rows();
  await expect.poll(logged, { timeout: 15_000 }).toContain(`failed ${row!.id} 500`);
  await handoffs(["failed"]);

  // Her own calls go to a local host: the pull takes https, or http on localhost only.
  const unsent = async (init: RequestInit = {}): Promise<{ status: number; body: any }> => {
    const res = await fetch(`http://127.0.0.1:${port}/api/workshops/unsent`, {
      ...init,
      headers: { "Content-Type": "application/json", "x-intake-secret": SECRET },
    });
    return { status: res.status, body: await res.json() };
  };
  // Only rows at least 2 minutes old are offered: age this one instead of waiting.
  await server.d1(["--command", "UPDATE registrations SET created_at = created_at - 180000"]);
  const pulled = await unsent();
  expect(pulled.status).toBe(200);
  expect(pulled.body).toStrictEqual({ signups: [JSON.parse(stub.received[0]!.body)] });
  expect(shape(pulled.body)).toEqual(shape(fixture("unsent")));

  const ack = await unsent({ method: "POST", body: JSON.stringify({ signupIds: [row!.id] }) });
  expect(ack).toEqual({ status: 200, body: { marked: 1 } });
  expect((await rows())[0]).toMatchObject({ handoff: "sent", handoff_reason: "pulled" });
  expect((await unsent()).body).toEqual({ signups: [] });
});

test("(h) Sasha is silent: the person still sees success and the row is failed", async ({ page }) => {
  stub.status = null;
  await signUp(page);
  await received(1);
  const [row] = await rows();
  // Logged when the hand-off gives up, after its 4 seconds.
  await expect.poll(logged, { timeout: 20_000 }).toContain(`failed, no status ${row!.id}`);
  await handoffs(["failed"]);
});

test("(m) Sasha says the date is full: the form says so and no row is kept", async ({ page }) => {
  stub.status = 409;
  stub.body = JSON.stringify({ ok: false, result: "full" });
  await fillForm(page);
  await submit(page).click();
  await expect(error(page, "full")).toBeVisible();
  await expect(success(page)).toBeHidden();
  await expect(field(page, "name")).toHaveValue(person.name);
  await received(1);
  expect(await rows()).toEqual([]);
});

test("(n) Sasha counts a date full: the page shows it and picks the next one", async ({ page }) => {
  stub.places = { version: 1, dates: [{ date: first, places: 10, left: 0, state: "full" }] };
  await page.goto(`${base}/workshops/`);
  await expect(page.locator(`input[name="ws-evening"][value="${first}"]`)).toBeDisabled();
  await expect(page.locator(`input[name="ws-evening"][value="${second}"]`)).toBeChecked();
  expect(stub.received).toEqual([]);
});

test("(i) the 11th request of the day fails, keeps what was typed and saves no row", async ({ page }) => {
  for (let i = 0; i < 10; i += 1) expect((await post({ phone: `050-44444${String(i).padStart(2, "0")}` })).status).toBe(200);
  await received(10);
  await fillForm(page);
  await submit(page).click();
  await expect(error(page, "failed")).toBeVisible();
  await expect(success(page)).toBeHidden();
  await expect(form(page)).toBeVisible();
  for (const name of ["name", "phone", "email"] as const) await expect(field(page, name)).toHaveValue(person[name]);
  await expect(field(page, "consent")).toBeChecked();
  const saved = await rows();
  expect(saved).toHaveLength(10);
  expect(saved.map((row) => row.phone)).not.toContain(E164);
  expect(stub.received).toHaveLength(10);
});

test("(j) a post from a foreign Origin, or with none, is refused", async () => {
  for (const origin of ["https://evil.example", null]) expect((await post({}, origin)).status).toBe(403);
  await nothingSaved();
});

test("(k) the private list shows the sign-up with the token and is 404 without", async ({ page }) => {
  await signUp(page);
  for (const query of ["", "?k=wrong"]) {
    expect((await page.goto(`${base}/workshops-signups${query}`))!.status()).toBe(404);
    await expect(page.locator("body")).not.toContainText(person.name);
  }
  expect((await page.goto(`${base}/workshops-signups?k=x`))!.status()).toBe(200);
  const day = page.locator("section", { has: page.locator(`h2:text-is("${first}")`) });
  for (const value of [person.name, E164, person.email, "registered"]) {
    await expect(day.locator("td", { hasText: value })).toHaveCount(1);
  }
});

test("(l) the facts answer has the dates and price the page shows", async ({ page }) => {
  await page.goto(`${base}/workshops/`);
  const facts = (await (await fetch(`${base}/api/workshops/facts`)).json()) as { priceIls: number; workshops: { date: string; soldOut: boolean }[] };
  const shown = await page
    .locator('input[name="ws-evening"]')
    .evaluateAll((radios) => (radios as HTMLInputElement[]).map((r) => ({ date: r.value, soldOut: r.disabled })));
  const told = facts.workshops
    .filter((w) => w.date >= israelDay(Date.now()))
    .map(({ date, soldOut }) => ({ date, soldOut }));
  expect(shown).toEqual(told);
  expect(shown.map((w) => w.date)).toContain(first);
  await expect(page.locator("#seat dl")).toContainText(`${facts.priceIls} שקלים`);
});
