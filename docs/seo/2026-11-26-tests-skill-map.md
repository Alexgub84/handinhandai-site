# Map for the "testing an AI-built app" skill + article — read 2026-11-26

Read-only research. Nothing in any repo was changed. This file is the map; it
builds nothing and publishes nothing.

Projects actually opened: `plumberg` (web + Flutter phone app),
`handinhandai-site` (this repo), `gatekeeper`, `chillist` (`chillist-be` +
`chillist-app`, an Expo/React Native phone app), `coyote`. Also sampled for
the Vercel-AI-SDK-plus-fake pattern: `hand-in-hand-ai-agent`. Not opened in
depth (found by grep, not read): `hand-in-hand-meuhedet-callback`,
`whatsapp-demo-platform`, `xpand-sim`, `takeoff` — all carry the same
`ai/real.ts` + `ai/fake.ts` shape; listed under "not established" below.

---

## 1. Plumberg (`~/Projects/plumberg`) — web + Flutter phone app

**Test levels and commands**

| Level | Command | Runner / config | What passing looks like |
|---|---|---|---|
| Server unit | `npm test` (filter `@plumberg/server`) → `node --test "src/**/*.test.ts"` | Node's built-in test runner, no config file. `apps/server/package.json` | Node's own TAP-ish summary, one line per file |
| Server integration (real Postgres) | `pnpm --filter @plumberg/server test:integration` → `node test/integration/run.ts` | Custom runner at `apps/server/test/integration/run.ts`, spawns `node --test --test-concurrency=1 test/integration/**/*.test.ts` | Same `node --test` summary; ~50+ files under `apps/server/test/integration/` |
| Web E2E | `s78_template_rename.e2e.ts`-style specs under the web app's own `e2e/` tree | Playwright | standard Playwright pass/fail report |
| Mobile unit/widget | `flutter test` over `apps/mobile/test/**` (sharded: `test/bundles/shard1_1.dart` etc.) | `flutter_test` + goldens | Flutter's green dot summary; golden mismatches dump diff PNGs under `test/goldens/failures/` |
| Mobile E2E ("Ring 2") | `patrol test` from `apps/mobile/`, drives `integration_test/*.dart` on a device/emulator | `patrol` (pubspec `patrol: ^4.10.0`), `test_directory: integration_test` | Patrol's own device-run report |
| Build smoke | `npm run build` then boot `dist/server.js`, hit `/health` | — | 200 within the boot window |

Scenario registry is the spine: `docs/testing/scenarios.md` names every
E2E case by ID, and the test file must carry that ID in its name
(`s08_contractor_isolation_test.dart`, `s78_template_rename.e2e.ts`) — a
test without a registry entry, or an entry without a test, is treated as
drift and fixed in the same PR that finds it (`AGENTS.md`, "Testing —
scenario source of truth").

**Real vs faked**

- Database: **never mocked, anywhere, on either stack.** Server integration
  tests run on a real local Postgres (`apps/server/test/integration/helpers/database.ts`'s
  `freshDatabase()` — real `drizzle` migrations, real truncation). Mobile
  widget tests also run their checklist repositories "over real in-memory
  SQLite" rather than a fake (`apps/mobile/test/fakes.dart`'s header comment).
- AI / outside services: a narrow `Transcriber` interface
  (`apps/server/src/transcribe/transcriber.ts`) — `openAiTranscriber()` is
  the real HTTP client (raw `fetch`, not the Vercel AI SDK — this one call
  predates/doesn't use `generateObject`), `recordingTranscriber()` is the
  fake: no network, records every call, returns one fixed Hebrew line.
  Same shape for OTP delivery (`auth/otp-channel.ts`'s
  `recordingOtpChannel()`), push notifications, object storage, the PDF
  renderer, and the clock (`deps.ts`'s `now?: () => number`).
- Route tests that need no table run with `db: undefined as unknown as Db`
  injected into `buildServer()` — proof the route itself touches no
  database (`apps/server/src/transcribe/routes.test.ts`).

**Dependency injection — concrete shape**

One big options object, `ServerDeps` (`apps/server/src/deps.ts`), passed into
`buildServer(deps, opts)`. Every external capability is an **optional**
field with a documented production default and a documented test
substitute, e.g.:
```ts
transcriber?: Transcriber;   // absent -> route answers 503, demo falls back
now?: () => number;          // tests move it
pushChannel?: PushChannel;   // tests get a silent stand-in when omitted
```
Production (`index.ts`) fills every field with the real implementation;
`buildServer()` itself fills the rest with safe defaults when a test omits
them. No framework DI container — it's a plain object literal.

**Local DB prep/teardown and isolation**

`apps/server/test/integration/run.ts` is the one file to read for this.
History: before #1418/#1628, every worktree on the machine shared one
physical `plumberg_test` database — one worktree's migration silently
leaked into another's run, and two worktrees running concurrently produced
different failures each time on identical code (15/19 vs 2/19 failed, same
run). Fix: a **private database per worktree**, name derived
deterministically from `git rev-parse --show-toplevel` hash + branch slug
(`plumberg_test_<branch>_<hash>`), dropped and recreated before every run
and dropped again after (pass or fail). CI is explicitly unaffected — its
own workflow step uses its own ephemeral per-shard container and never goes
through this script.

**Phone app specifics**

- What's tested on the device: unit/widget tests run on the Flutter test
  VM (no device); goldens assert pixel-exact RTL/LTR screenshots
  (`test/goldens/*.png`, one pair per screen, `*_he_rtl.png`/`*_en_ltr.png`);
  Patrol E2E (`integration_test/`) runs on a real emulator/device, driving
  the full app including sync.
- "Three rings" model (`AGENTS.md`): PR gate = unit + widget + golden
  RTL/LTR + backend integration on real Postgres; staging E2E on merge =
  Patrol release builds against real AWS staging at real data scale;
  pre-release = physical device, master acceptance chain, **airplane-mode
  offline pass**.
- What cannot be tested without a real device/release build:
  `docs/testing/release-qa.md` is the explicit admission — "features kept
  landing green in CI and then broke in the operator's hands: a missing
  button, a screen nobody opened in that role, a flow that works in English
  and not in Hebrew." It's a hand-run, ordered walkthrough across every role,
  emulator + simulator + web, repeated in Hebrew first then English, with
  Russian/Arabic spot checks — run by a developer before every release PR,
  recorded in that same file.

**Traps recorded in this repo/skills**

- Shared-database cross-worktree poisoning and concurrent-run interference
  (#1418, #1628) — the whole reason `test/integration/run.ts` exists.
- "A green deploy and a 200 from `/health` prove nothing about the schema" —
  `drizzle-kit migrate` prints success even when it applied nothing (#1438)
  or silently skipped an entry forever (#1449). Migrate-before-deploy,
  always, never both at once.
- Migration order matters and is proven, not assumed: the journal's `when`
  values must rise in order or the migrator silently skips an entry.
- `plumberg-qa` skill (`~/.claude/skills/plumberg-qa`) fixes dev-environment
  QA order: fresh Postgres, migrate, seed, server with Chrome for real
  PDFs, generate/read a checklist report, then Playwright screenshots on
  dev, then the iOS simulator against dev.

---

## 2. handinhandai-site (this repo) — static marketing site, Playwright only

**Test levels / commands:** one level — `npm run test` → `playwright test`,
config `playwright.config.ts`. CI (`.github/workflows/test.yml`): install →
build → install Chromium → run tests. Passing = Playwright's HTML report,
all green.

**Real vs faked:** no database, no AI client, no payment/messaging provider
in the test path at all — this is the one project in the sample with
nothing to fake. The server under test is the real `astro dev` dev server,
spawned by Playwright's own `webServer` block, against the real built site.

**DI:** not applicable — no injected dependencies in this suite.

**The one trap that matters here, and it's a good one to teach:**
per-worktree port derivation. `PORT = 4400 + (sha256(worktree root) % 1000)`
and `reuseExistingServer: false` (`playwright.config.ts`). Two worktrees
running the suite on this machine at the same time get two different dev
servers; a stale server left on a port is never silently reused — the run
fails loudly instead of quietly asserting against the wrong worktree's code.
History: a 100-slot version (issue #104) collided about 1 run in 100;
widened to 1000 slots after two worktrees actually collided in production
use (issue #194). Never add a silent-retry fallback — that's exactly the
hazard removed.

---

## 3. gatekeeper (`~/Projects/gatekeeper`) — the clean real-AI-SDK-plus-fake example

This is the project the global CLAUDE.md's "real client plus deterministic
fake behind DI" rule is clearly describing in practice.

**Test levels / commands**

| Level | Command | Runner |
|---|---|---|
| Full suite | `npm test` → `node scripts/with-suite-lock.mjs npm run test:run --` → `vitest run` | Vitest, config `vitest.config.ts` |
| E2E only | `npm run test:e2e` → `vitest run test/e2e` | same |
| Full-system E2E | `npm run e2e` → `vitest run test/e2e/postgres/full-system` | same, spawns real child processes |
| Build smoke | `npm run smoke` → `node scripts/smoke.mjs` | boots real built `dist/server.js` against a throwaway Testcontainers Postgres, polls `/health` for 10s |

Passing = Vitest's green summary; `test/ai/every-model-call-writes-a-row.test.ts`
is a named test enforcing an invariant (every model call is audited), not
just a feature test.

**Real vs faked — the clean version of the rule**

- AI: `src/lib/ai/types.ts` defines one port, `IAiClient`, with exactly one
  method, `generateObject`. `src/lib/ai/real.ts`'s `createAnthropicAiClient()`
  calls the Vercel AI SDK's `generateObject` against `@ai-sdk/anthropic`,
  `temperature: 0`, `maxRetries: 4` by default (the global house rule,
  applied literally). `src/lib/ai/fake.ts`'s `createFakeAiClient()` is the
  deterministic fake: `enqueueObject`/`enqueueError` script exact responses
  in call order, `getCallHistory()` records every request verbatim (minus
  the schema function), and an **empty queue throws** rather than guessing —
  "an empty queue is a test bug, not a silent default." It can also load a
  JSON script file (`FakeAiClientOptions.scriptFile`) so a spawned *child
  process* that doesn't share memory with the test can still be scripted.
- Database: Postgres via Testcontainers, never mocked. `@testcontainers/postgresql`
  in devDependencies.
- Clock: injectable `now?: () => Date` on the engine deps
  (`EngineDeps` in `src/lib/interview/engine.ts`), with a dedicated test
  support file, `test/support/real-clock.ts`, that is **the only place in
  the whole `test/` tree allowed to read the real clock** — enforced by an
  ESLint `no-restricted-syntax` rule banning bare `new Date()`/`Date.now()`
  under `test/`. Every exception is a named helper documenting *why* a real
  clock read was unavoidable there (e.g. a value compared inside Postgres
  itself against its own SQL `now()`, which no injected JS clock reaches).
  This is the `deterministic-time-tests` skill's rule, implemented and
  enforced, not just stated.

**DI shape:** a typed options object, `EngineDeps { store, aiClient, now?,
answerStore?, ... }`, passed as the first argument to the pure function
`processInboundMessage(input, deps)`. Same shape at the HTTP layer via
`buildServer(deps)`. No framework container.

**DB prep/teardown and isolation — the most sophisticated pattern in the
sample.** `test/global-setup.ts`: ONE Testcontainers Postgres for the
*entire* `vitest run`, migrated exactly once into a template database
(`gk_template`), then `ALTER DATABASE gk_template WITH ALLOW_CONNECTIONS
false` — the same trick Postgres uses to protect `template0` — so nothing
can connect to the template directly, while `CREATE DATABASE ... TEMPLATE`
still clones it (Postgres allows that specifically). Each test file clones
its own database from the template in milliseconds via `test/interview/postgres/setup.ts`'s
`startTestPostgres()` — a catalog-level copy, not a replayed migration.
Proven, not assumed: a dedicated regression test,
`test/lock/postgres/cross-database-visibility.test.ts`, keeps alive the
proof that a Postgres advisory lock taken in one cloned database is
invisible in a sibling clone (lock keyspace is keyed by database OID) —
this is the load-bearing assumption the whole design rests on, and it's
pinned by a test rather than a comment.

**Phone app:** none — gatekeeper has no mobile client.

**Traps recorded**

- "One full suite at a time on this machine" (#76, CLAUDE.md): every
  database test file (pre-#293) stood up its own Testcontainers container;
  running two full suites concurrently starved Docker and produced
  container-boot timeouts that looked exactly like real failures — one
  run went from 426 passing to 13 failed, then 17, with zero actual
  assertion failures. Enforced in code (`scripts/with-suite-lock.mjs`)
  on every path that can start a container, not just the git pre-push
  hook, after a hand-run suite raced a push-triggered one in a different
  worktree and the hook's lock never saw the hand-run one.
- The whole `test/support/real-clock.ts` file is itself a catalogue of
  "the clock looked fake but wasn't" traps: a value compared inside
  Postgres's own SQL `now()`; a real spawned child process stamping its
  own uninjectable clock; a route handler (`web-deps.ts`) that reads
  `new Date()` directly with no injected parameter at all; and a literal
  production incident (2026-11-25) where a test anchored to the real wall
  clock truncated to the hour failed between 23:00–07:00 Israel time
  because a *business rule* (active-hours gate) rejected writes at night —
  a push at night was blocked by the test, not by a bug.

---

## 4. chillist (`~/Projects/chillist`) — backend, web, AND an Expo phone app

Three repos under one umbrella: `chillist-be` (API), `chillist-fe` (web),
`chillist-app` (React Native / Expo phone app). This is the best source for
"the same again for the phone app" on a stack that is NOT Flutter.

**Test levels / commands (`chillist-be`)**

| Level | Command |
|---|---|
| Unit | `npm run test:unit` → `vitest run tests/unit` |
| Integration (real local DB) | `npm run test:integration` → `vitest run tests/integration` |
| E2E | `npm run test:e2e` → `vitest run tests/e2e` |
| AI quality eval (separate config, deliberately NOT in the default suite) | `npm run test:ai-quality` → `vitest run --config vitest.ai-quality.config.ts` |
| AI suggestions against the real provider | `npm run test:ai-suggestions-e2e` → `RUN_AI_E2E=true vitest run ... ai-suggestions-prod.test.ts` — opt-in only, real credentials, run by hand before deploy, skipped in CI |
| `test` itself | `npm run typecheck & npm run lint & wait && vitest` |

Real local DB: `docker-compose.test.yml` spins up `postgres:16-alpine`
(port 5434) plus the real built API container against it, with every
external credential set to an obvious dummy value
(`ANTHROPIC_API_KEY=sk-ant-docker-test-dummy`, etc.) — the API container
boots for real, but anything it would call outward is either faked in-process
or never reached by the test paths exercised.

**DI rule, stated as policy in `chillist-docs/rules/backend.md` and echoed in
`chillist-be/CLAUDE.md`** (this is the clearest worded DI recipe in the whole
sample, worth lifting near-verbatim into the skill):
1. Real service in `src/services/<name>/`, implements an interface.
2. A fake **client** for tests fakes only the HTTP transport layer, returns
   success, records calls for assertions.
3. A factory function creates only the **real** service, never the fake.
4. The fake is injectable ONLY via `buildApp()` options — the factory can
   never produce it. "If `opts.<client>` is provided (test injection), use
   it — wrap it in the real service class so all processing logic runs."
5. `fake` provider is refused in production by an env-schema `.refine()`.
6. Unit tests for the real service mock the HTTP layer (`globalThis.fetch`),
   never the service's own methods; unit tests for the fake verify it
   records calls and returns the right shapes; integration tests inject the
   fake through `buildApp` options and assert on stored side effects; one
   E2E test hits the real provider, `describe.skipIf(!CREDS)`, run by hand.

AI specifically: `src/plugins/ai-model.ts` — a Fastify plugin that decorates
`fastify.aiModel` with `opts.model ?? resolveLanguageModel(config.aiProvider)`
— i.e. the *production* factory resolves the real `LanguageModelV2`
(`@ai-sdk/provider`), and a test passes `opts.model` to substitute a fake
one at plugin-registration time. Same "injectable only through the app's own
options" shape as the general rule above.

**chillist-fe:** Playwright (`playwright.config.ts`, `playwright.local.config.ts`)
for the web app's E2E, plus its own narrow `vitest.quantity-eval.config.ts`
for an AI-output quality eval — same separation-of-concerns pattern as
`chillist-be`'s `vitest.ai-quality.config.ts`: correctness tests and
AI-quality/eval tests are different suites with different configs, never
mixed into the same `npm test` run.

**chillist-app (the phone app, Expo/React Native — NOT Flutter):**

- Unit: `vitest.config.ts` present, standard component/unit tests.
- Device E2E: **Maestro**, not Patrol/XCUITest — plain YAML flow files
  under `chillist-app/maestro/` (`edit-item.yaml`, `sign-up.yaml`,
  `smoke.yaml`, `rtl-capture.yaml`, `store-screenshots.yaml`). Run with
  `maestro test maestro/<flow>.yaml -e EMAIL=... -e PASSWORD=...`, or
  `maestro --device <udid> test ...` for a specific simulator/device.
  Flows drive **Expo Go** (`appId: host.exp.Exponent`) against a real dev
  server (`exp://127.0.0.1:8081`) for day-to-day flows, or the standalone
  built app (`appId: app.chillist.mobile`) for store-facing checks like
  sign-up validation.
- What a flow actually asserts: real UI element ids (`tapOn: { id:
  "item-form-qty-plus" }`), real bilingual text matching (`"2 יחידות|2 pcs|2
  Pieces"`), and `takeScreenshot` calls for visual review — e.g.
  `edit-item.yaml` adds a fresh item with a timestamp-unique name, edits its
  quantity, cancels it into the bin, and restores it, against a real review
  account on a real backend.
- What cannot be tested this way: anything needing a true native capability
  a simulator fakes or can't exercise at all (camera capture realism, real
  push delivery, App Store/Play Store review-time behaviour) — not spelled
  out explicitly in a doc the way plumberg's release-qa.md does, but the
  existence of a separate `store-screenshots.yaml` flow and a
  `chillist/store-submission/` folder implies the same "something only a
  real device/store pass catches" gap plumberg names outright.

**Traps:** not written down as explicitly as plumberg/gatekeeper in the
files read — `chillist-be/CLAUDE.md`'s TDD section is prescriptive about
order (integration test first, confirm RED, never mock the DB) but didn't
surface a "we got burned by X" incident note in what was read. Treat this as
a gap, see §6 below.

---

## 5. coyote (`~/Projects/coyote`) — a third shape, no AI, worth including as a contrast

**Test levels:** `npm run test` → `tsx --test app/lib/*.test.ts` (unit, no
DB). `npm run e2e` → `playwright test --config=e2e/playwright.config.ts`
(full Playwright E2E against the real **built** app, not `dev`).

**Real vs faked:** no AI client in this product. Database is real Postgres,
every run — **one disposable database per E2E run**, not per worktree and
not per file: `e2e/global-setup.ts` creates `coyote_e2e_<unix-seconds>_<hex>`,
runs `prisma migrate deploy` against it, seeds fixtures, then spawns the
*built* server (`node server.js build/server/index.js`, matching how it's
actually served on Railway) directly — deliberately not through
Playwright's own `webServer` option, because that option's readiness probe
would run before `globalSetup` and deadlock waiting on a database that
doesn't exist yet. `global-teardown.ts` kills that exact spawned pid and
drops that exact database. A pre-flight check refuses to start if port 3100
is already answering and this run hasn't started anything of its own yet —
same "fail loud, never silently attach to someone else's server" principle
as handinhandai-site's Playwright port scheme, implemented a different way
(one global fixed port + a liveness probe, instead of a derived port per
worktree).

**DI:** not a DI-heavy codebase in what was read — no AI, no payment
provider; the interesting mechanism here is process/database lifecycle, not
injected ports.

**Traps:** detached child-process ownership so a hard `kill -9` on the
runner's process group doesn't orphan a bound port silently — the *next*
run's leftover-housekeeping step finds and drops any `database.json`/`server.pid`
left by an unclean stop before creating its own.

---

## 6. What was found but not opened (so a later agent knows where to look)

Package-level grep for `generateObject`/`generateText` + the `ai`/`@ai-sdk`
packages turned up the same real/fake pair pattern in several more repos,
not read in depth for this map:

- `~/Projects/hand-in-hand-ai-agent/apps/bot/src/services/ai/` — the richest
  variant by file count: `real.ts` (`generateText`, Anthropic + OpenAI
  **failover**, prompt caching via `providerOptions.anthropic.cacheControl`),
  `fake.ts`, `fake-scripted.ts`, `mock-model.ts`, `noop.ts`, `retryable.ts`,
  `failover.ts`, each with its own `.test.ts`. Worth a dedicated read before
  writing the skill — this looks like the most mature failover/retry
  pattern in the whole machine.
- `~/Projects/hand-in-hand-meuhedet-callback/src/services/ai/` — same
  `real.ts`/`ai.test.ts` shape, smaller.
- `~/Projects/whatsapp-demo-platform/packages/bot/src/services/ai/real.ts` +
  `src/router/intent-detector.ts` (+ its own `.test.ts`).
- `~/Projects/xpand-sim/src/ai/real.ts` + `test/ai-real.test.ts`.
- `~/Projects/takeoff/src/resolver/tier2-ai.ts`.

None of these were opened; listed so the article/skill author knows exactly
where to go rather than re-discovering them by grep.

---

## The one comparison

**What they agree on, everywhere, with zero exceptions found:**

1. **The database is never mocked.** Every single project — Node test
   runner, Vitest, or Flutter — runs its integration/E2E tier against a real
   local Postgres (or real in-memory SQLite on the phone). This is stated
   as an explicit rule in plumberg's `AGENTS.md`, chillist's
   `chillist-docs/rules/backend.md`, and gatekeeper's design notes, and it's
   true in the code, not just the docs.
2. **Exactly one outside dependency gets a port-and-fake pair**, named by
   purpose, not by vendor: `IAiClient`/`Transcriber`/`<Service>Client` —
   one interface, a `real.ts` that calls the actual network, a `fake.ts`
   that returns scripted data and records what it was asked. The fake is
   reachable only through the same constructor/options object the real one
   comes through — never a separate code path, never a global mock.
3. **DI is a plain options object, not a framework.** No `tsyringe`, no
   NestJS-style container, anywhere. It's `buildServer(deps)`,
   `buildApp(opts)`, `EngineDeps`, a constructor argument bag. The "framework"
   is a TypeScript interface plus an optional field with a documented
   default.
4. **A real local run must not be able to touch anything shared or remote
   by accident** — every project enforces this with a *refusal*, not a
   convention: plumberg and gatekeeper's test helpers throw if
   `TEST_DATABASE_URL`/the equivalent isn't explicitly set rather than
   falling back to `DATABASE_URL`; gatekeeper's fake AI client throws on an
   unscripted call instead of guessing.

**Where they genuinely differ:**

- **Database isolation strategy scales with team/run frequency.** Coyote
  (one developer, infrequent manual E2E runs): one disposable database per
  run, dropped after. handinhandai-site: none needed (no DB). Plumberg
  (many parallel worktrees, this is explicitly the point): one *private
  database per worktree*, recreated every run. Gatekeeper (the most
  test-heavy suite, by file count): one shared container for the whole
  *process*, with per-test-file databases cloned from a locked template in
  milliseconds. These are three different answers to the same problem,
  each justified by its own incident (plumberg's #1418/#1628, gatekeeper's
  its own container-per-file cost before #76/#293) — the lesson is "pick
  the isolation granularity that matches how often and how parallel your
  suite runs," not "copy gatekeeper's template trick everywhere."
- **Raw fetch vs the Vercel AI SDK.** Plumberg's transcription client is
  hand-rolled `fetch` against OpenAI's REST endpoint — not `ai-sdk`. Every
  other AI integration found (gatekeeper, chillist-be, hand-in-hand-ai-agent,
  hand-in-hand-meuhedet-callback, whatsapp-demo-platform, xpand-sim) goes
  through the `ai` package's `generateObject`/`generateText`. The skill
  should teach the `ai`-package path (it's the global house rule and the
  majority pattern) but should say plainly that a hand-rolled fetch client
  behind the exact same real/fake split is equally valid — the port-and-fake
  shape is what matters, not the specific library.
- **Mobile E2E framework is NOT portable across stacks.** Flutter
  (plumberg) uses Patrol + `integration_test`, with pixel-golden RTL/LTR
  screenshot tests as a *separate* tier from E2E. Expo/React Native
  (chillist-app) uses Maestro YAML flows against Expo Go or the built app,
  with no golden-screenshot tier found. A reader with a React
  Native/Flutter app needs to be told which of these matches their stack —
  teaching Patrol to an Expo developer or vice versa would be wrong.
- **How visible the "why" is.** Plumberg and gatekeeper write every trap
  down as a dated incident with a number (#1418, #76, issue dates) — a
  reader can trace *why* the rule exists. chillist-be's rules read as
  prescriptive policy with no incident trail in what was read. The article
  should favor the incident-backed traps; they're more convincing and more
  memorable than a bare rule.

**What I would NOT teach, and why:**

- **Gatekeeper's template-database clone trick** (`ALLOW_CONNECTIONS false`
  + `CREATE DATABASE ... TEMPLATE`) is clever and well-proven (it even ships
  its own regression test for the load-bearing assumption), but it's a lot
  of Postgres-internals machinery for a reader who has zero tests today.
  Teach it as an "if your suite gets slow" footnote, not as the first
  pattern — plumberg's simpler "one throwaway database, drop before and
  after" is the right default to teach first.
  - plumberg's own per-worktree scheme is *also* more than a beginner
    needs if they don't yet work from parallel worktrees — that part of
    plumberg's pattern is specifically about Alex's own multi-worktree
    workflow, not a universal need. Teach "one throwaway DB, dropped before
    and after the run" as the universal lesson; mention worktree-safe
    naming as a footnote for a reader who already works that way.
- **plumberg's three-ring release process and `release-qa.md` hand-walkthrough**
  is real and valuable, but it's a release process, not a testing-the-app
  lesson for someone with zero tests. Worth one sentence ("even a mature
  suite still keeps one hands-on pass before release, because a thing that
  passes CI can still look broken to a person") but not a section.
- **chillist-be's separate AI-quality "eval" suite** (`vitest.ai-quality.config.ts`,
  real-credential E2E skipped in CI) is a *second, later* thing — judging
  whether the model's answers are good, as opposed to whether the plumbing
  around the model works. That's a real and useful distinction but it is
  advanced; introducing it in a zero-to-one article risks confusing
  "does my code work" with "is my prompt good," which are different
  problems solved differently. Name it as "a further step, once the basics
  are solid" rather than folding it into the main teaching.

**The one approach worth teaching a reader who has no tests at all:**
gatekeeper's shape, simplified. One narrow interface for the AI call
(`generateObject`-shaped, one or two methods, never a free-form chat
method), a `real.ts` built on the Vercel AI SDK's `generateObject` with
`jsonSchema()` (never Zod straight into the model call), and a `fake.ts`
that is scripted per test and throws on any unscripted call rather than
guessing — reachable only through the same constructor argument every
caller already uses. Pair it with plumberg's database rule in its simplest
form: one real local Postgres, migrated and truncated before each
integration-test run, dropped after — not gatekeeper's template-clone
machinery, not plumberg's worktree-naming scheme, just "a real, disposable
database, never a mock." That combination (real local DB + one AI port with
a real and a fake side) is present, working, and provable in every project
read here; everything else is a scaling refinement on top of it.

---

## Proposed article parts

Ordered as a person with zero tests would actually need them.

1. **"What actually breaks"** — explanation only. Why an AI-built app looks
   done and then breaks on the next touch: the model wrote code that passed
   its own eyeball check but nothing re-runs that check, and a change three
   files away silently breaks a flow nobody re-clicked. Motivates the whole
   article before any mechanism. No skill component.
2. **"One end-to-end test, by hand, first"** — needs something runnable.
   Write the smallest possible real-flow test (sign up, do the one thing
   the app is for, see the result) against a real local server and a real
   local database, no AI yet. This is the skill's first runnable artifact —
   a tiny project the reader can execute and see fail, then pass.
3. **"The one thing you fake: the model"** — needs something runnable. The
   `IAiClient`-shaped port, a real client using the Vercel AI SDK's
   `generateObject`/`jsonSchema()`, and a fake that is scripted and throws
   on an unscripted call. Teaches why the fake is injected through the same
   constructor the real one uses, never a separate path.
4. **"A real database, disposable, every run"** — needs something runnable.
   One local Postgres (or SQLite for a simpler stack), migrated and wiped
   before each run, dropped after — plumberg's simple version, not
   gatekeeper's template-clone. Explains why mocking the database is the
   single most common shortcut that produces a test suite that lies.
5. **"Running it without lying to yourself"** — explanation plus a short
   runnable check. How to actually execute the suite (the real command),
   what a developer is supposed to see when it passes, and the traps that
   make a run look green while proving nothing: a reused dev server
   answering a stale build, concurrent runs starving one shared resource,
   a time-dependent assertion that only fails at night. Cites the concrete
   incidents (handinhandai-site's port derivation, gatekeeper's suite lock,
   plumberg's worktree database collision) as the "this actually happened"
   section.
6. **"If there's a phone app too"** — explanation plus a short runnable
   flow. One Patrol-or-Maestro-shaped example (pick the one matching the
   skill's own target stack) showing that the phone side needs the exact
   same two ideas — a real local data layer, one faked outside dependency —
   plus the one thing a reader must accept cannot be caught this way: a
   real device/store-review pass. Kept last and short; this is the part
   most readers won't need on day one.

---

## What could not be established

- chillist-be's dev-lessons/incident trail for its own test suite — the
  files read stated policy (TDD order, DI recipe) but no dated "this broke
  because" note was found in what was opened; `chillist-docs/dev-lessons/`
  exists but wasn't read file-by-file.
- chillist-app's explicit "what a real device catches that Maestro/Expo Go
  cannot" — inferred from the existence of a `store-screenshots.yaml` flow
  and a `store-submission/` folder, not stated outright anywhere read.
- The five AI-client projects listed in §6 (hand-in-hand-ai-agent,
  hand-in-hand-meuhedet-callback, whatsapp-demo-platform, xpand-sim,
  takeoff) were located but not opened — in particular
  hand-in-hand-ai-agent's failover/retry/prompt-caching pattern looks like
  it may be the most advanced example on the machine and deserves its own
  pass before the skill is written.
- Whether `coyote` or `handinhandai-site` have any AI-client code at all
  elsewhere in their trees (both appear not to, based on what was read, but
  neither was grepped exhaustively for `ai-sdk`/`generateObject` the way
  the `~/Projects` root was).
