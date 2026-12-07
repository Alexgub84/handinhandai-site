/**
 * Single registry for the public Claude skills handed to readers of the
 * store-publishing, WhatsApp Cloud API and testing guides (issue #155,
 * second half).
 * Everything derived from the release — the asset URL most of all — is
 * computed here, in one place, from `SKILLS_REPO` + `VERSION` + the skill
 * key. Nothing else on the site is allowed to encode that URL shape by
 * hand: see docs/council/2026-11-09-skill-distribution.md, which spent five
 * paragraphs refusing exactly that drift.
 *
 * Bumping `VERSION` after `Alexgub84/claude-skills` cuts a new tagged
 * release updates every download link on the site (the hand-off card on
 * every skill-carrying guide, and the install page) in the same build.
 */

/** Public repo that publishes the skills as immutable versioned release assets. */
export const SKILLS_REPO = "Alexgub84/claude-skills";

/**
 * The release currently live. `v2.0.0` moves `test-an-ai-built-app.zip` to
 * the skill's own 2.0.0 (`metadata.version` in its `SKILL.md`,
 * `last-walked: 2026-12-03`, read via `git show` on
 * `origin/feat/test-an-ai-built-app-v2` in `~/Projects/claude-skills`):
 * thirteen steps instead of eleven, the two new ones being an explicit
 * login/session step (Step 6 — a real seeded user and a real session,
 * never a mocked auth client) and an explicit hand-back step (Step 13 —
 * the scenario registry). `store-publishing.zip` and
 * `meta-whatsapp-cloud-api.zip` are republished unchanged under this tag,
 * so bumping the constant moves all three download links at once and
 * leaves no link pointing at `v1.4.1`.
 *
 * NOT YET CONFIRMED LIVE. Unlike every prior bump's comment on this line,
 * this one was written before the tag exists: `gh release list -R
 * Alexgub84/claude-skills` on 2026-12-06 shows `v1.4.1` as the latest
 * release, no `v2.0.0`. Bumping this constant now means the three download
 * links on the site (the hand-off card on every skill-carrying guide, and
 * `/install-skill`) point at a release that 404s until someone cuts
 * `v2.0.0` in `claude-skills` and confirms the three assets return HTTP
 * 200 the way every earlier bump's comment records having done. That is
 * a separate, later action — out of this change's own scope (work order
 * for issue #248 bumps the constant; it does not publish a release) — and
 * must happen before this deploys, or the links break for every reader
 * who clicks one in between.
 *
 * Previous: `v1.4.1`, confirmed 2026-12-03 (Alex's direct order, same
 * day — "do it", after the review of the test skill — v1.4.1 fixes
 * `test-an-ai-built-app`'s disposable-database step: it used to truncate
 * every table gated only on `TEST_DATABASE_URL` being set, which could
 * empty a reader's one hosted database; it now refuses unless the
 * connection's host looks disposable, differs from `DATABASE_URL`, and the
 * database name carries the suite's prefix).
 */
const VERSION = "2.0.0";

export interface SkillEntry {
  /** Display name — also the skill's folder name in the public repo. */
  name: string;
  /** One-sentence, factual description of what the skill does (Hebrew). */
  description: string;
}

export const SKILLS = {
  "store-publishing": {
    name: "store-publishing",
    description:
      "אותו תהליך שבמדריך הזה — מחשבון המפתח ועד הלחיצה שאין ממנה חזרה — ארוז כקובץ אחד ש־Claude מבצע שלב אחרי שלב.",
  },
  "meta-whatsapp-cloud-api": {
    name: "meta-whatsapp-cloud-api",
    description:
      "אותו תהליך שבמדריך הזה — מהבקשה לאימות העסק ועד הודעת הבדיקה הראשונה שעוברת — ארוז כקובץ אחד ש־Claude מבצע שלב אחרי שלב.",
  },
  "test-an-ai-built-app": {
    name: "test-an-ai-built-app",
    description:
      "אותו תהליך שבמדריך הזה — מקריאת מצב הפרויקט ועד פקודה אחת שמריצה מסלול אמיתי ונכשלת כשהוא נשבר — ארוז כקובץ אחד ש־Claude מבצע שלב אחרי שלב.",
  },
} as const satisfies Record<string, SkillEntry>;

export type SkillKey = keyof typeof SKILLS;

/** The one function that knows the release-asset URL shape. */
export function skillAssetUrl(key: SkillKey): string {
  return `https://github.com/${SKILLS_REPO}/releases/download/v${VERSION}/${key}.zip`;
}

/** Exposed for the install page's dated line and disclosures. */
export const skillsVersion = VERSION;
