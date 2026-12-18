# Fix the /stats 500: stop building one UNION ALL term per guide (#282)

## Intent
The authenticated `/stats` dashboard answers HTTP 500 ("Dashboard query failed") on every request, so the usage report cannot read the staleness and salt signals and prints `ANALYTICS_SALT: unknown`. After the fix `/stats` renders again, and `npm run usage:report -- --days 7` prints `set` or `MISSING` for the salt and a real staleness result. Collection is unaffected (the collector writes; last event 1h ago).

## Design (DRAFT - manager decides)
Root cause (reproduced): `functions/stats.ts` builds three queries (arrived, reached hand-off, clicked) as `GUIDES.map(...).join(' UNION ALL ')`. `GUIDES` now has 10 entries. Remote D1 rejects a compound SELECT past 5 terms: `too many terms in compound SELECT: SQLITE_ERROR [code: 7500]` (proved with a read-only 5/6/10-term UNION against `hih-analytics --remote`: 5 passes, 6 and 10 fail). The failure is thrown inside the one `Promise.all`, lands in the catch at the end of the handler, and returns the 500 text. The guide count crossed 5 when guides were added (the file's own comment already warns of this for the per-part query and says to extend a single grouped query).

Approach the code already implies: replace the three UNION ALL queries with one grouped query each (or one combined query), using `GROUP BY path` with `path IN (<guide paths>)`, exactly like the top-referrer and per-part queries beside them. Build zero rows in JS: `guideCount(rows, path)` already looks up by path, so a guide with no events must resolve to 0 (builder verifies it does; if it returns undefined, make it return 0).
- Option A (lean): three grouped queries, one per metric. Smallest change, same shape as today's three results, so the rendering code below is untouched.
- Option B: one query with conditional `COUNT(DISTINCT CASE ...)` columns per guide path. Fewer round trips but rewires the three result consumers.
Invariant: a guide with zero events still shows 0, never a missing row; the comment above the queries ("guaranteeing a row per guide") is updated to say the guarantee now comes from the JS default. No guide-count ceiling must exist afterwards: the fix must keep working with 20 guides.

## File map
- functions/stats.ts:L547-L580 - replace the three `GUIDES.map(...).join(' UNION ALL ')` queries with grouped queries; update the comment at L547-549 and the stale "12 today" comment near L603-606 if it is now wrong.
- functions/stats.ts:L657+ (`guideCount` and the `guideStats` map) - confirm absent paths yield 0; adjust only if not.
- tests/analytics.spec.ts - read it first. If it can run the dashboard query path (wrangler pages dev), add a case with more than 5 guides' worth of paths; if it cannot, do not invent a harness: say so in the PR.
- docs/decisions/DECISIONS.md - add a section: `## 2026-12-18, fix /stats and review the GPU guide` with Alex's words: "Yes, fix this and review what people read on the GPU guide page and if they click skill download because maybe we need to improve this page." (File exists; append.)
- docs/analytics/site-changes.md - NO line needed: the rule excludes internal-dashboard-only changes, and nothing a visitor sees or the collector writes changes. (Builder: add nothing.)

## Acceptance criteria
- `npm run build` - exits 0 (astro check + build)
- `curl -s -o /dev/null -w '%{http_code}' "https://handinhandai.com/stats?k=$(grep -m1 '^STATS_TOKEN=' local/analytics/secrets.md | cut -d= -f2)"` - prints 200 (run after deploy; use the branch preview host first if one exists; token never echoed)
- `npm run usage:report -- --days 7` - the report's ANALYTICS_SALT line reads `set` (or `MISSING`) and not `unknown (/stats responded HTTP 500`; run after the fix is live on handinhandai.com

## Out of scope
- The D1 queries in scripts/usage/*.sql (they already work).
- The per-part funnel query, GUIDES contents, GitHub download fetch, collector (functions/api/e.ts), schema, Cloudflare settings or secrets.
- run.mjs behaviour (it reported the 500 honestly). Improving its note to say "dashboard query failed" is a separate order.
- The GPU guide review Alex also asked for (what people read, whether they click download): that is an analysis and possibly a page edit, its own order, and needs the /stats-independent usage report data.

## Open questions
- Option A vs B (lean A).
- Date the 500 began is unknown: it started when GUIDES passed 5 entries. The usage reports before that date may have had signals; not investigated.
- The GPU-guide review and page improvement need their own work order (not drafted here).
