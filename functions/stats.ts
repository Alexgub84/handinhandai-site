/**
 * /stats — the visitor dashboard, rendered at the edge.
 *
 * Locked by default. It serves a page only when one of these is configured:
 * - `ACCESS_AUD` is set, and Cloudflare Access put a JWT on the request, or
 * - `STATS_TOKEN` is set, and the request carries it as `?k=`.
 *
 * With neither configured it answers 404, so a deploy that forgot the secrets
 * never exposes the data. There is no JSON endpoint: the HTML is the only way
 * the numbers leave the edge.
 */

import { formatDownloadCount, sumDownloads } from './lib/github-releases.mjs';

interface Env {
  ANALYTICS_DB?: D1Database;
  ACCESS_AUD?: string;
  STATS_TOKEN?: string;
  ANALYTICS_SALT?: string;
}

interface Row {
  [key: string]: string | number | null;
}

const DAY_OPTIONS = [7, 30, 90, 180] as const;

// Per-guide funnel (issue #149 / the funnel half of #155). `functions/stats.ts`
// has no access to Astro's content collection — it's a standalone edge
// function reading D1 only — so the guide list is a small hardcoded config,
// one line to extend when a third guide ships.
//
// `clickLabels` matches both today's plain-Markdown hand-off link (the
// visible link text, which the existing click-tracking fallback chain
// already lands on as the label) and the `data-track` string
// `SkillHandoff.astro` sets once issue 155-2 ships
// (`skill-handoff-download-<skill-key>`) — so this query needs no change the
// moment that component replaces the Markdown paragraph.
// `parts` (issue #174) is a hand-kept echo of each guide's own `parts`
// frontmatter (`src/content/articles/<slug>.md`) — this edge function has
// no access to Astro's content collection (same reason `GUIDES` itself is
// hardcoded, see above), so the dashboard can't discover a guide's declared
// part ids on its own. Keep this list in the same order as the frontmatter;
// a guide with no `parts` declared gets an empty array and the "Parts"
// funnel simply doesn't render for it (the opt-in invariant, issue #174).
//
// `asset` is the skill's release ZIP name, not a per-guide identifier: when
// two guides share a skill (today, publish-app-to-stores and
// web-app-to-store-shell both declare `skill: "store-publishing"` and so
// both carry `asset: "store-publishing.zip"`), they resolve to the exact
// same `downloadCountsByAsset()` lookup and the exact same computed
// `data-track` labels (`skill-handoff-download-<skill-key>`, etc. — see
// `SkillHandoff.astro`). GitHub's count carries no referrer, so there is no
// way to split it back out per guide. The "downloads from GitHub" line
// rendered per guide card must say so plainly — naming the skill and every
// guide that shares it — rather than reading as that one guide's own count.
//
// `asset` is OPTIONAL (group-guides batch 1, Alex's order 2026-11-24): a
// guide that carries no skill has no release asset, no GitHub download
// count, and no download `data-track` label. Three things follow, and all
// three are guarded below rather than left to coincidence:
// `downloadCountsByAsset()` skips it, the `sharedWith` filter requires
// `asset !== undefined` on BOTH sides before matching (two skill-less
// guides must never bucket together merely because both are `undefined`),
// and the per-guide downloads line says plainly that there is no skill
// instead of printing `undefined — 0 downloads`.
interface GuideEntry {
  readonly path: string;
  readonly title: string;
  /** The skill's release ZIP name. Absent on a guide that carries no skill. */
  readonly asset?: string;
  readonly clickLabels: readonly string[];
  readonly parts: readonly string[];
}

const GUIDES: readonly GuideEntry[] = [
  {
    path: '/articles/publish-app-to-stores',
    title: 'Publish an app to the stores',
    asset: 'store-publishing.zip',
    clickLabels: ['github.com/Alexgub84/claude-skills', 'skill-handoff-download-store-publishing'],
    parts: ['who-is-this-for', 'comparison', 'prepare', 'procedure', 'review', 'field-note'],
  },
  {
    path: '/articles/get-verified-for-whatsapp-cloud-api',
    title: 'Get verified for the WhatsApp Cloud API',
    asset: 'meta-whatsapp-cloud-api.zip',
    clickLabels: ['github.com/Alexgub84/claude-skills', 'skill-handoff-download-meta-whatsapp-cloud-api'],
    parts: ['verification-basics', 'app-vs-api', 'limits', 'rejections', 'procedure', 'after-verification'],
  },
  {
    path: '/articles/web-app-to-store-shell',
    title: 'Turn a website into a store app',
    // Same asset as publish-app-to-stores — both guides declare
    // `skill: "store-publishing"` in frontmatter, so they resolve to the
    // identical GitHub release asset and the identical `data-track` labels.
    // See the "downloads from GitHub" comment block above `GUIDES` for what
    // that means for the per-guide downloads line.
    asset: 'store-publishing.zip',
    clickLabels: ['github.com/Alexgub84/claude-skills', 'skill-handoff-download-store-publishing'],
    parts: ['who-is-this-for', 'android-shell', 'signing-step', 'iphone-honest', 'testers', 'costs'],
  },
  {
    path: '/articles/app-got-tangled',
    title: 'The app built with AI got tangled',
    // No `asset`: this guide carries no skill (group-guides batch 1 — the
    // tangled-app triage workflow would be the only subject of that batch
    // the strategy allows a skill on, and it ships, if at all, as its own
    // later order with its own release). The tracked click is therefore the
    // hire route every guide already has via `GuideHandoffClosing.astro`'s
    // full-state WhatsApp button, whose `data-track` is computed from the
    // slug — not a GitHub download label, since there is no download.
    clickLabels: ['guide-about-whatsapp-app-got-tangled'],
    parts: [
      'who-is-this-for',
      'what-tangled',
      'rewrite-or-not',
      'triage',
      'what-makes-it-worse',
      'field-note',
    ],
  },
  {
    path: '/articles/sell-an-ai-built-app',
    title: 'Make money from an AI-built app',
    // No `asset`: this guide carries no skill either (group-guides batch 1 —
    // the settled strategy forbids a skill on a guide whose body is a
    // decision a reader makes rather than a procedure a reader runs, and
    // this guide is a decision about whether and how to monetise). Same
    // tracked click as the guide above it: the hire route every guide
    // already has via `GuideHandoffClosing.astro`'s full-state WhatsApp
    // button, whose `data-track` is computed from the slug.
    clickLabels: ['guide-about-whatsapp-sell-an-ai-built-app'],
    parts: [
      'who-is-this-for',
      'two-businesses',
      'four-routes',
      'can-you-hand-it-over',
      'who-takes-a-cut',
      'field-note',
    ],
  },
  {
    path: '/articles/terms-of-use-privacy-cost',
    title: 'What terms of use and a privacy policy cost',
    // No `asset`: no skill here either (group-guides batch 1 — this guide's
    // honest answer is "go to a lawyer", which is a decision a reader makes
    // and not a procedure a reader runs, so a skill on it is the theatre the
    // settled strategy forbids). Same tracked click as the two guides above
    // it: the hire route `GuideHandoffClosing.astro` already emits on every
    // guide, computed from the slug.
    clickLabels: ['guide-about-whatsapp-terms-of-use-privacy-cost'],
    parts: [
      'who-is-this-for',
      'three-demands',
      'what-it-costs',
      'when-a-lawyer',
      'before-you-call',
      'field-note',
    ],
  },
  {
    path: '/articles/does-my-app-have-holes',
    title: 'Does the app built for me have holes',
    // No `asset`: no skill here either (group guide 4, Alex's order
    // 2026-11-26 — this is a decision guide for a non-technical owner, and
    // the programme's test admits a skill only for a runnable procedure).
    // Same tracked click as the three guides above it: the hire route
    // `GuideHandoffClosing.astro` already emits on every guide, computed
    // from the slug.
    clickLabels: ['guide-about-whatsapp-does-my-app-have-holes'],
    parts: [
      'who-is-this-for',
      'what-a-hole-is',
      'check-yourself',
      'questions',
      'whose-problem',
      'field-note',
    ],
  },
  {
    path: '/articles/test-an-ai-built-app',
    title: 'Put tests on an app built with AI',
    // Group guide 5, Alex's direct order 2026-11-26. The first guide to
    // carry the third public skill. Issue #261 added a second guide below
    // (`what-makes-a-test-real`) that declares the same `skill` and so the
    // same `asset` — this entry's `sharedWith` now resolves to both guides,
    // same shared-asset shape as the two store-publishing guides above.
    asset: 'test-an-ai-built-app.zip',
    clickLabels: [
      'github.com/Alexgub84/claude-skills',
      'skill-handoff-download-test-an-ai-built-app',
    ],
    parts: [
      'who-and-why',
      'what-goes-in',
      'one-seam',
      'fake-the-model',
      'how-it-runs',
      'phone',
      'field-note',
    ],
  },
  {
    path: '/articles/what-makes-a-test-real',
    title: 'What makes a test real',
    // Alex's order of 2026-12-07 moved this guide off `test-an-ai-built-app`
    // and onto its own skill, `test-strategy`: that one builds a project's
    // first test, this one decides which tests are worth having and reviews
    // a suite that already has far too many. So this is the ONLY guide
    // carrying `test-strategy.zip` — `sharedWith` finds no partner for it
    // and its downloads line reads as its own count, unlike the two
    // store-publishing guides or this guide's former pairing above.
    asset: 'test-strategy.zip',
    clickLabels: ['github.com/Alexgub84/claude-skills', 'skill-handoff-download-test-strategy'],
    // Rewritten in the same order so the guide teaches a non-developer
    // rather than only defining terms. `how-tests-divide` is deliberately
    // absent: it is now an H3 inside `what-a-test-is` and folds into that
    // part's numbers, which is the documented behaviour for an undeclared
    // heading. Keep this list identical to the article's own `parts`
    // frontmatter, in the same order, or the funnel silently reports zero
    // for a part that is being reached.
    parts: [
      'what-a-test-is',
      'the-sabotage-check',
      'four-holes',
      'too-many-tests',
      'outside-connections',
      'what-the-rules-caught',
    ],
  },
  {
    path: '/articles/hebrew-model-on-rented-gpu',
    title: 'Run a Hebrew model on a rented GPU',
    // Issue #275. The fifth public skill, `self-hosted-llm-setup`, released
    // in Alexgub84/claude-skills — the ZIP name this entry's `asset` must
    // carry exactly, per `skillAssetUrl()` in src/data/skills.ts.
    asset: 'self-hosted-llm-setup.zip',
    clickLabels: ['github.com/Alexgub84/claude-skills', 'skill-handoff-download-self-hosted-llm-setup'],
    // Keep identical to the article's own `parts` frontmatter, in the same
    // order — see the comment on `what-makes-a-test-real` above for why.
    parts: ['what-we-did', 'why-this-shape', 'the-steps', 'what-went-wrong', 'the-numbers'],
  },
];

// `SkillHandoff.astro` (155-2) carries `data-track-section="skill-handoff"`
// on its root element — the manager's ruling on this order amended 155-2 to
// add it, specifically so "reached the hand-off" has something to observe.
// Until that component ships (or until it does, if this order lands first),
// this section id doesn't exist in any row yet, so "reached" reads zero —
// expected, not a bug.
const HANDOFF_SECTION = 'skill-handoff';

const GITHUB_RELEASES_URL = 'https://api.github.com/repos/Alexgub84/claude-skills/releases';
const GITHUB_CACHE_MS = 5 * 60 * 1000;

// Module-scope cache: resets whenever Cloudflare evicts and respawns the
// isolate, same "not a persistent cache" pattern `functions/api/e.ts`
// documents for `loggedMissingSalt`. Keeps this well under GitHub's 60
// req/hour unauthenticated limit for a low-traffic, operator-only page.
let githubCache: { at: number; releases: unknown[] } | null = null;

interface GithubRelease {
  assets?: Array<{ name?: string; download_count?: number }>;
}

/**
 * Fetches every release once per cache window and sums each guide's asset
 * downloads across all of them. Never throws: on any fetch failure, non-200,
 * or unparseable body it returns `null` for every guide, and the caller
 * renders the dash/fail-soft text — this must never block the rest of the
 * page (same contract the file already documents for a D1 query failure).
 */
const downloadCountsByAsset = async (): Promise<Record<string, number | null> | null> => {
  try {
    const now = Date.now();
    let releases: unknown[];
    if (githubCache && now - githubCache.at < GITHUB_CACHE_MS) {
      releases = githubCache.releases;
    } else {
      const response = await fetch(GITHUB_RELEASES_URL, {
        headers: { 'User-Agent': 'handinhandai-site-stats', Accept: 'application/vnd.github+json' },
      });
      if (!response.ok) return null;
      releases = (await response.json()) as unknown[];
      githubCache = { at: now, releases };
    }
    const result: Record<string, number | null> = {};
    for (const guide of GUIDES) {
      // A guide with no skill has no asset to look up — skip it rather than
      // writing an `undefined` key into the lookup.
      if (guide.asset !== undefined) {
        result[guide.asset] = sumDownloads(releases as GithubRelease[], guide.asset);
      }
    }
    return result;
  } catch (error) {
    console.error('[ANALYTICS_DASHBOARD] GitHub release fetch failed', error instanceof Error ? error.message : error);
    return null;
  }
};

const notFound = (): Response =>
  new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });

const escape = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Constant-time-ish comparison so a wrong token cannot be guessed by timing. */
const sameToken = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const authorised = (request: Request, env: Env): boolean => {
  if (env.ACCESS_AUD && request.headers.get('cf-access-jwt-assertion')) return true;
  const token = env.STATS_TOKEN;
  if (!token) return false;
  const given = new URL(request.url).searchParams.get('k') ?? '';
  return given.length > 0 && sameToken(given, token);
};

const rowsOf = async (db: D1Database, sql: string, ...binds: unknown[]): Promise<Row[]> => {
  const result = await db
    .prepare(sql)
    .bind(...binds)
    .all<Row>();
  return result.results ?? [];
};

const num = (value: string | number | null): number =>
  typeof value === 'number' ? value : Number(value ?? 0);

/** A horizontal bar table: label, bar, value. */
const barTable = (title: string, rows: Row[], labelKey: string, valueKey: string, empty: string): string => {
  if (!rows.length) return `<section><h2>${escape(title)}</h2><p class="empty">${escape(empty)}</p></section>`;
  const max = Math.max(...rows.map((row) => num(row[valueKey])), 1);
  const body = rows
    .map((row) => {
      const value = num(row[valueKey]);
      const label = String(row[labelKey] ?? '(none)') || '(none)';
      return `<tr>
        <td class="label" title="${escape(label)}">${escape(label)}</td>
        <td class="bar"><span style="width:${((value / max) * 100).toFixed(1)}%"></span></td>
        <td class="num">${value.toLocaleString('en-US')}</td>
      </tr>`;
    })
    .join('');
  return `<section><h2>${escape(title)}</h2><div class="scroll"><table>${body}</table></div></section>`;
};

/** How long ago a timestamp was, in the coarse words an operator reads at a glance. */
const ago = (ms: number): string => {
  const diff = Date.now() - ms;
  if (diff < 0) return 'just now';
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const sparkline = (rows: Row[]): string => {
  if (!rows.length) return '<p class="empty">No visits recorded yet.</p>';
  const max = Math.max(...rows.map((row) => num(row.visitors)), 1);
  const bars = rows
    .map((row) => {
      const height = Math.max(2, (num(row.visitors) / max) * 100);
      return `<span class="day" style="height:${height.toFixed(1)}%" title="${escape(row.day)}: ${num(
        row.visitors,
      )} visitors, ${num(row.views)} views"></span>`;
    })
    .join('');
  return `<div class="spark">${bars}</div>
    <p class="axis"><span>${escape(rows[0]?.day)}</span><span>${escape(rows[rows.length - 1]?.day)}</span></p>`;
};

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!authorised(request, env)) return notFound();

  const db = env.ANALYTICS_DB;
  if (!db) {
    return new Response('Analytics database is not bound to this deployment.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  const url = new URL(request.url);
  const requested = Number(url.searchParams.get('days'));
  const days = DAY_OPTIONS.includes(requested as (typeof DAY_OPTIONS)[number]) ? requested : 30;
  const since = `-${days} days`;

  // Issue #149: every `rowsOf` query below hides `env = 'preview'` rows by
  // default — a row with no recorded environment (`env IS NULL`, the 601
  // rows that predate this column) is shown as "unknown", never silently
  // reclassified as either. `?preview=1` brings preview rows back.
  const previewOn = url.searchParams.get('preview') === '1';
  const previewParam = previewOn ? 1 : 0;
  const ENV_CLAUSE = `(env = 'live' OR env IS NULL OR ?2 = 1)`;

  /** Escapes a static, hardcoded (never user-supplied) SQL string literal. */
  const sqlStr = (value: string): string => `'${value.replace(/'/g, "''")}'`;

  try {
    const [
      lastEvent,
      daily,
      totals,
      sources,
      campaigns,
      entries,
      devices,
      countries,
      depth,
      reach,
      clicks,
      funnel,
      guideArrived,
      guideReached,
      guideClicked,
      guideSources,
      guidePartsStats,
      downloadCounts,
    ] = await Promise.all([
      rowsOf(db, `SELECT MAX(ts) AS last_ts FROM events WHERE env = 'live' OR env IS NULL OR ?1 = 1`, previewParam),
      rowsOf(
        db,
        `SELECT day, COUNT(DISTINCT visitor) AS visitors, COUNT(DISTINCT session) AS sessions,
                SUM(CASE WHEN type = 'view' THEN 1 ELSE 0 END) AS views
           FROM events WHERE day >= date('now', ?1) AND ${ENV_CLAUSE} GROUP BY day ORDER BY day`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT COUNT(DISTINCT visitor) AS visitors, COUNT(DISTINCT session) AS sessions,
                SUM(CASE WHEN type = 'view' THEN 1 ELSE 0 END) AS views,
                (SELECT ROUND(AVG(best) / 1000.0) FROM (
                   SELECT MAX(value) AS best FROM events
                    WHERE type = 'end' AND day >= date('now', ?1) AND ${ENV_CLAUSE} GROUP BY session)) AS avg_seconds,
                (SELECT ROUND(AVG(best)) FROM (
                   SELECT MAX(value) AS best FROM events
                    WHERE type = 'depth' AND day >= date('now', ?1) AND ${ENV_CLAUSE} GROUP BY session)) AS avg_depth
           FROM events WHERE day >= date('now', ?1) AND ${ENV_CLAUSE}`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT COALESCE(NULLIF(utm_source, ''), NULLIF(ref_host, ''), 'direct') AS source,
                COUNT(DISTINCT session) AS sessions
           FROM events WHERE type = 'view' AND day >= date('now', ?1) AND ${ENV_CLAUSE}
          GROUP BY source ORDER BY sessions DESC LIMIT 15`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT utm_campaign AS campaign, COUNT(DISTINCT session) AS sessions
           FROM events WHERE type = 'view' AND utm_campaign IS NOT NULL AND day >= date('now', ?1) AND ${ENV_CLAUSE}
          GROUP BY campaign ORDER BY sessions DESC LIMIT 10`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT path, COUNT(DISTINCT session) AS sessions
           FROM events WHERE type = 'view' AND day >= date('now', ?1) AND ${ENV_CLAUSE}
          GROUP BY path ORDER BY sessions DESC LIMIT 10`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT COALESCE(device, 'unknown') AS device, COUNT(DISTINCT session) AS sessions
           FROM events WHERE type = 'view' AND day >= date('now', ?1) AND ${ENV_CLAUSE}
          GROUP BY device ORDER BY sessions DESC`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT COALESCE(country, '??') AS country, COUNT(DISTINCT session) AS sessions
           FROM events WHERE type = 'view' AND day >= date('now', ?1) AND ${ENV_CLAUSE}
          GROUP BY country ORDER BY sessions DESC LIMIT 10`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT bucket, COUNT(*) AS sessions FROM (
           SELECT CASE
                    WHEN MAX(value) >= 90 THEN '90-100%'
                    WHEN MAX(value) >= 75 THEN '75-89%'
                    WHEN MAX(value) >= 50 THEN '50-74%'
                    WHEN MAX(value) >= 25 THEN '25-49%'
                    ELSE '0-24%'
                  END AS bucket
             FROM events WHERE type = 'depth' AND day >= date('now', ?1) AND ${ENV_CLAUSE} GROUP BY session)
          GROUP BY bucket ORDER BY bucket DESC`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT section, COUNT(DISTINCT session) AS sessions,
                ROUND(AVG(NULLIF(value, 0)) / 1000.0, 1) AS avg_seconds
           FROM events WHERE type = 'section' AND section IS NOT NULL AND day >= date('now', ?1) AND ${ENV_CLAUSE}
          GROUP BY section ORDER BY sessions DESC LIMIT 20`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT label, COALESCE(section, '-') AS section, COUNT(*) AS clicks,
                COUNT(DISTINCT session) AS sessions
           FROM events WHERE type = 'click' AND day >= date('now', ?1) AND ${ENV_CLAUSE}
          GROUP BY label, section ORDER BY clicks DESC LIMIT 20`,
        since,
        previewParam,
      ),
      rowsOf(
        db,
        `SELECT
           COUNT(DISTINCT session) AS arrived,
           COUNT(DISTINCT CASE WHEN session IN (
             SELECT session FROM events WHERE type = 'section' AND section LIKE '%contact%'
              AND day >= date('now', ?1) AND ${ENV_CLAUSE}) THEN session END) AS reached_contact,
           COUNT(DISTINCT CASE WHEN session IN (
             SELECT session FROM events WHERE type = 'click' AND href LIKE '%wa.me%'
              AND day >= date('now', ?1) AND ${ENV_CLAUSE}) THEN session END) AS opened_whatsapp
           FROM events WHERE type = 'view' AND day >= date('now', ?1) AND ${ENV_CLAUSE}`,
        since,
        previewParam,
      ),
      // Per-guide funnel (issue #149 / funnel half of #155). Each of the
      // next three is one UNION ALL query across GUIDES, guaranteeing a row
      // per guide (even a guide with zero matches) instead of GROUP BY
      // silently omitting an absent path.
      rowsOf(
        db,
        GUIDES.map(
          (guide) => `SELECT ${sqlStr(guide.path)} AS path, COUNT(DISTINCT session) AS n
             FROM events
            WHERE type = 'view' AND path = ${sqlStr(guide.path)} AND day >= date('now', ?1) AND ${ENV_CLAUSE}`,
        ).join(' UNION ALL '),
        since,
        previewParam,
      ),
      rowsOf(
        db,
        GUIDES.map(
          (guide) => `SELECT ${sqlStr(guide.path)} AS path, COUNT(DISTINCT session) AS n
             FROM events
            WHERE type = 'section' AND section = ${sqlStr(HANDOFF_SECTION)} AND path = ${sqlStr(guide.path)}
              AND day >= date('now', ?1) AND ${ENV_CLAUSE}`,
        ).join(' UNION ALL '),
        since,
        previewParam,
      ),
      rowsOf(
        db,
        GUIDES.map(
          (guide) => `SELECT ${sqlStr(guide.path)} AS path, COUNT(DISTINCT session) AS n
             FROM events
            WHERE type = 'click' AND path = ${sqlStr(guide.path)}
              AND label IN (${guide.clickLabels.map(sqlStr).join(', ')})
              AND day >= date('now', ?1) AND ${ENV_CLAUSE}`,
        ).join(' UNION ALL '),
        since,
        previewParam,
      ),
      // Top referrer per guide path: ordered by (path, sessions DESC) so the
      // first row seen per path while iterating in order is that path's top
      // referrer — no window function needed for D1 compatibility.
      rowsOf(
        db,
        `SELECT path, COALESCE(NULLIF(utm_source, ''), NULLIF(ref_host, ''), 'direct') AS source,
                COUNT(DISTINCT session) AS sessions
           FROM events
          WHERE type = 'view' AND day >= date('now', ?1) AND ${ENV_CLAUSE}
            AND path IN (${GUIDES.map((guide) => sqlStr(guide.path)).join(', ')})
          GROUP BY path, source ORDER BY path, sessions DESC`,
        since,
        previewParam,
      ),
      // Per-part funnel (issue #174). One row per (path, section) pair that
      // actually occurred among the guide paths — reach (distinct sessions
      // that reached the section) and median dwell in seconds, scoped to
      // that guide's own path so two guides reusing a part id (e.g.
      // "procedure" on both skill guides) never merge, unlike the
      // site-wide "Section reach" table above. A single query grouped by
      // (path, section), not a UNION ALL per (guide, part) pair — D1's
      // local emulator (and, per its docs, the hosted service) caps a
      // compound SELECT at a handful of terms, which the guide×part count
      // here (12 today) already exceeds; this also naturally covers the
      // fixed layout ids (answer, closing, related, skill-handoff) on the
      // same path, which the JS lookup below simply never reads for a
      // guide that didn't declare them as a body part. Median is computed
      // with a window function over just the dwell-qualifying rows
      // (value > 500ms) — confirmed to work against this D1 instance,
      // unlike the ORDER BY/LIMIT/OFFSET trick the top-referrer query above
      // uses for an unrelated reason (avoiding a window function there was
      // a style choice, not a compatibility requirement found while
      // building this).
      rowsOf(
        db,
        `WITH reach_scoped AS (
           SELECT path, section AS part, session
             FROM events
            WHERE type = 'section' AND path IN (${GUIDES.map((guide) => sqlStr(guide.path)).join(', ')})
              AND day >= date('now', ?1) AND ${ENV_CLAUSE}
            GROUP BY path, section, session
         ),
         dwell_ranked AS (
           SELECT path, section AS part, MAX(value) AS ms,
                  ROW_NUMBER() OVER (PARTITION BY path, section ORDER BY MAX(value)) AS rn,
                  COUNT(*) OVER (PARTITION BY path, section) AS cnt
             FROM events
            WHERE type = 'section' AND path IN (${GUIDES.map((guide) => sqlStr(guide.path)).join(', ')})
              AND value > 0 AND day >= date('now', ?1) AND ${ENV_CLAUSE}
            GROUP BY path, section, session
         )
         SELECT r.path AS path, r.part AS part, COUNT(*) AS reach,
                (SELECT ROUND(AVG(d.ms) / 1000.0, 1) FROM dwell_ranked d
                  WHERE d.path = r.path AND d.part = r.part
                    AND d.rn IN ((d.cnt + 1) / 2, (d.cnt + 2) / 2)) AS median_seconds
           FROM reach_scoped r
          GROUP BY r.path, r.part`,
        since,
        previewParam,
      ),
      downloadCountsByAsset(),
    ]);

    const total = totals[0] ?? {};
    const steps = funnel[0] ?? {};
    const arrived = num(steps.arrived);
    const share = (value: number): string =>
      arrived ? `${Math.round((value / arrived) * 100)}%` : '-';

    const guideCount = (rows: Row[], path: string): number => num(rows.find((row) => row.path === path)?.n ?? 0);
    const guideTopSource = (path: string): string | null => {
      const row = guideSources.find((r) => r.path === path);
      return row ? String(row.source ?? 'direct') : null;
    };
    const guideStats = GUIDES.map((guide) => {
      const guideArrivedCount = guideCount(guideArrived, guide.path);
      const guideShare = (value: number): string =>
        guideArrivedCount ? `${Math.round((value / guideArrivedCount) * 100)}%` : '-';
      // Issue #174: this guide's own declared parts, reach descending — a
      // funnel reads in roughly document order that way without the
      // dashboard needing the parts list in any particular order itself.
      const parts = guide.parts
        .map((id) => {
          const row = guidePartsStats.find((r) => r.path === guide.path && r.part === id);
          const reach = num(row?.reach ?? 0);
          return {
            id,
            reach,
            share: guideShare(reach),
            medianSeconds: row?.median_seconds == null ? null : num(row.median_seconds),
          };
        })
        .sort((a, b) => b.reach - a.reach);
      return {
        guide,
        arrived: guideArrivedCount,
        reached: guideCount(guideReached, guide.path),
        clicked: guideCount(guideClicked, guide.path),
        share: guideShare,
        topSource: guideTopSource(guide.path),
        downloads:
          guide.asset !== undefined && downloadCounts ? downloadCounts[guide.asset] ?? null : null,
        // Every guide (including this one) whose `asset` matches — see the
        // comment above `GUIDES` for why this can be more than one. The
        // `!== undefined` test on BOTH sides is load-bearing, not
        // defensive: without it, every skill-less guide would match every
        // other skill-less guide on `undefined === undefined` and they
        // would all report each other as sharing a skill none of them has.
        sharedWith:
          guide.asset === undefined
            ? []
            : GUIDES.filter((other) => other.asset !== undefined && other.asset === guide.asset).map(
                (other) => other.title,
              ),
        parts,
      };
    });

    // The honest-failure signal (issue #117): a binding that silently stops
    // writing looks, from outside, exactly like a quiet site. Showing when
    // the last event actually landed turns that into something an operator
    // can see at a glance, without reading a single row by hand.
    const lastTs = lastEvent[0]?.last_ts != null ? num(lastEvent[0].last_ts) : null;
    const STALE_HOURS = 12;
    const stale = lastTs === null || Date.now() - lastTs > STALE_HOURS * 60 * 60 * 1000;
    const lastEventLabel = lastTs === null ? 'no events recorded yet' : `last event ${ago(lastTs)}`;

    // Issue #138: the collector fails closed and writes nothing when the
    // salt secret is absent. Say so here, next to the pulse, so the
    // dashboard reads as "paused, here's why" instead of just looking quiet.
    const saltMissing = !env.ANALYTICS_SALT;

    const tabs = DAY_OPTIONS.map(
      (option) =>
        `<a class="${option === days ? 'on' : ''}" href="?days=${option}${
          url.searchParams.get('k') ? `&k=${encodeURIComponent(url.searchParams.get('k') ?? '')}` : ''
        }">${option}d</a>`,
    ).join('');

    // Issue #149: the only link that ever brings preview-tagged rows back —
    // preserves `k` and `days` exactly like the day tabs above.
    const kParam = url.searchParams.get('k');
    const previewToggleHref = (() => {
      const params = new URLSearchParams();
      if (kParam) params.set('k', kParam);
      params.set('days', String(days));
      if (!previewOn) params.set('preview', '1');
      return `?${params.toString()}`;
    })();
    const previewToggle = `<a class="${previewOn ? 'on' : ''}" href="${previewToggleHref}">${
      previewOn ? 'preview rows: shown' : 'preview rows: hidden'
    }</a>`;

    const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Visitors — handinhandai.com</title>
<style>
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
</style>
</head><body><div class="wrap">
<header>
  <h1>Visitors — handinhandai.com</h1>
  <span class="pulse${stale ? ' stale' : ''}" title="The timestamp of the most recent row in the events table.">${escape(lastEventLabel)}</span>
  ${saltMissing ? '<span class="pulse stale" title="The ANALYTICS_SALT secret is not set on this environment — the collector fails closed and writes no rows.">ANALYTICS_SALT is not set — collection is paused</span>' : ''}
  <nav>${tabs}</nav>
  <nav>${previewToggle}</nav>
</header>
<p class="note">Preview rows (our own branch-review and Playwright traffic) are hidden by default. Rows with no recorded environment — written before issue #149 — are shown as unknown, never silently reclassified as live or preview.</p>

<section>
  <h2>Last ${days} days</h2>
  <div class="tiles">
    <div class="tile"><b>${num(total.visitors).toLocaleString('en-US')}</b><span>visitors</span></div>
    <div class="tile"><b>${num(total.sessions).toLocaleString('en-US')}</b><span>sessions</span></div>
    <div class="tile"><b>${num(total.views).toLocaleString('en-US')}</b><span>pageviews</span></div>
    <div class="tile"><b>${num(total.avg_seconds)}s</b><span>avg engaged</span></div>
    <div class="tile"><b>${num(total.avg_depth)}%</b><span>avg scroll depth</span></div>
  </div>
</section>

<section>
  <h2>Visitors per day</h2>
  ${sparkline(daily)}
</section>

<section>
  <h2>Contact funnel</h2>
  <div class="funnel">
    <div class="step"><span>Arrived</span><div class="bar" style="width:100%"></div><span>${arrived}</span></div>
    <div class="step"><span>Reached contact</span><div class="bar" style="width:${
      arrived ? (num(steps.reached_contact) / arrived) * 100 : 0
    }%"></div><span>${share(num(steps.reached_contact))}</span></div>
    <div class="step"><span>Opened WhatsApp</span><div class="bar" style="width:${
      arrived ? (num(steps.opened_whatsapp) / arrived) * 100 : 0
    }%"></div><span>${share(num(steps.opened_whatsapp))}</span></div>
  </div>
</section>

<div class="grid">
  ${barTable('Traffic sources', sources, 'source', 'sessions', 'No sessions in this window.')}
  ${barTable('Campaigns', campaigns, 'campaign', 'sessions', 'No campaign-tagged links yet.')}
  ${barTable('Landing pages', entries, 'path', 'sessions', 'No sessions in this window.')}
  ${barTable('Devices', devices, 'device', 'sessions', 'No sessions in this window.')}
  ${barTable('Countries', countries, 'country', 'sessions', 'No sessions in this window.')}
  ${barTable('Scroll depth', depth, 'bucket', 'sessions', 'No scroll data yet.')}
</div>

<section>
  <h2>Section reach</h2>
  <div class="scroll"><table>
    <tr><td class="label"><b>Section</b></td><td class="num"><b>Sessions</b></td><td class="num"><b>Avg s</b></td></tr>
    ${
      reach.length
        ? reach
            .map(
              (row) =>
                `<tr><td class="label">${escape(row.section)}</td><td class="num">${num(
                  row.sessions,
                )}</td><td class="num">${num(row.avg_seconds)}</td></tr>`,
            )
            .join('')
        : '<tr><td class="label" colspan="3">No section data yet.</td></tr>'
    }
  </table></div>
</section>

<section>
  <h2>Clicks</h2>
  <div class="scroll"><table>
    <tr><td class="label"><b>Label</b></td><td class="label"><b>Section</b></td><td class="num"><b>Clicks</b></td><td class="num"><b>Sessions</b></td></tr>
    ${
      clicks.length
        ? clicks
            .map(
              (row) =>
                `<tr><td class="label">${escape(row.label)}</td><td class="label">${escape(
                  row.section,
                )}</td><td class="num">${num(row.clicks)}</td><td class="num">${num(row.sessions)}</td></tr>`,
            )
            .join('')
        : '<tr><td class="label" colspan="4">No clicks recorded yet.</td></tr>'
    }
  </table></div>
</section>

<section>
  <h2>Per guide</h2>
  <p class="note">GitHub's own count lags by tens of minutes and includes downloads made while testing — a floor on real interest, not a count of readers.</p>
  <div class="guides">
    ${guideStats
      .map(
        (stat) => `<section>
      <h2>${escape(stat.guide.title)}</h2>
      <div class="funnel">
        <div class="step"><span>Arrived</span><div class="bar" style="width:100%"></div><span>${stat.arrived}</span></div>
        ${
          // "Reached hand-off" counts `data-track-section="skill-handoff"`,
          // a section only `SkillHandoff.astro` emits. A guide with no skill
          // has no such card, so this step could only ever read 0 — a row
          // that always reads 0 is worse than no row, so it is omitted for
          // that guide rather than printed as a false zero.
          stat.guide.asset === undefined
            ? ''
            : `<div class="step"><span>Reached hand-off</span><div class="bar" style="width:${
                stat.arrived ? (stat.reached / stat.arrived) * 100 : 0
              }%"></div><span>${stat.share(stat.reached)}</span></div>`
        }
        <div class="step"><span>${
          // The label must name what this guide's own `clickLabels` actually
          // match. On a skill guide that is the GitHub download; on a guide
          // with no skill it is the WhatsApp hire route from
          // `GuideHandoffClosing.astro`, which is not GitHub at all.
          stat.guide.asset === undefined ? 'Clicked WhatsApp (hire route)' : 'Clicked GitHub'
        }</span><div class="bar" style="width:${
          stat.arrived ? (stat.clicked / stat.arrived) * 100 : 0
        }%"></div><span>${stat.share(stat.clicked)}</span></div>
      </div>
      <p class="empty">Top referrer: ${stat.topSource ? escape(stat.topSource) : 'no sessions yet'}</p>
      <p class="downloads">${
        stat.guide.asset === undefined
          ? 'No skill attached to this guide — nothing to download, so there is no GitHub count to read'
          : stat.sharedWith.length > 1
          ? `${escape(stat.guide.asset)} — ${escape(
              formatDownloadCount(stat.downloads),
            )} downloads from GitHub, shared across every guide that teaches this skill (${stat.sharedWith
              .map(escape)
              .join(', ')}) — not a per-guide count`
          : `${escape(stat.guide.asset)} — ${escape(
              formatDownloadCount(stat.downloads),
            )} downloads from GitHub, this guide's own count (no other guide teaches this skill)`
      }</p>
      ${
        stat.parts.length
          ? `<div class="scroll"><table>
        <tr><td class="label"><b>Part</b></td><td class="num"><b>Reach</b></td><td class="num"><b>% of arrived</b></td><td class="num"><b>Median s</b></td></tr>
        ${stat.parts
          .map(
            (part) =>
              `<tr><td class="label">${escape(part.id)}</td><td class="num">${part.reach}</td><td class="num">${
                part.share
              }</td><td class="num">${part.medianSeconds == null ? '-' : part.medianSeconds}</td></tr>`,
          )
          .join('')}
      </table></div>`
          : ''
      }
    </section>`,
      )
      .join('')}
  </div>
</section>

<footer>First-party data, collected by this site only. Visitor ids rotate daily; no IP addresses, cookies or form contents are stored. Rows older than 180 days are deleted.</footer>
</div></body></html>`;

    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  } catch (error) {
    console.error('[ANALYTICS_DASHBOARD]', error instanceof Error ? error.message : error);
    return new Response('Dashboard query failed. Check that the schema is applied.', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
};
