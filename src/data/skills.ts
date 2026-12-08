/**
 * Single registry for the public Claude skills handed to readers of the
 * store-publishing, WhatsApp Cloud API and the two testing guides (issue
 * #155, second half).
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
 * The release currently live. `v2.3.0` adds a "When the review stalls"
 * section to `meta-whatsapp-cloud-api`: generalized from two private
 * runbooks, it covers when a stuck verification counts as stalled, the AI
 * business assistant route versus the automated case form, one question
 * per message, requesting a specialist transfer, and checking a case
 * number the assistant states before repeating it. Ordered by Alex
 * directly on 8 Dec 2026 — "Yes, of course, add this." (issue #269).
 *
 * The other three skills are republished unchanged under this tag, so
 * bumping the constant moves all four download links at once and leaves no
 * link pointing at `v2.2.0`.
 *
 * CONFIRMED LIVE, 2026-12-08. Alexgub84/claude-skills#19 merged, `v2.3.0`
 * tagged, the Release workflow published it, and the release asset URL was
 * checked with `curl -sI` and answers HTTP 302 (redirect to the asset,
 * GitHub's normal release-download behaviour):
 * `meta-whatsapp-cloud-api.zip`.
 *
 * Previous: `v2.2.0`, tagged and released 2026-12-07 with four assets
 * (confirmed by the release itself) — added `test-strategy`, deciding
 * which tests a change needs and at which layer before any is written.
 */
const VERSION = "2.3.0";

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
  "test-strategy": {
    name: "test-strategy",
    description:
      "אותו שיקול שבמדריך הזה — אילו בדיקות צריך, באיזו שכבה, ומה בסוויטה שיש כבר לא מוכיח כלום — ארוז כקובץ אחד ש־Claude מבצע שלב אחרי שלב, בלי לשנות שורה בקוד.",
  },
} as const satisfies Record<string, SkillEntry>;

export type SkillKey = keyof typeof SKILLS;

/** The one function that knows the release-asset URL shape. */
export function skillAssetUrl(key: SkillKey): string {
  return `https://github.com/${SKILLS_REPO}/releases/download/v${VERSION}/${key}.zip`;
}

/** Exposed for the install page's dated line and disclosures. */
export const skillsVersion = VERSION;
