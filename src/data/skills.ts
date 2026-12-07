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
 * The release currently live. `v2.2.0` adds a fourth skill,
 * `test-strategy` — deciding which tests a change needs and at which layer
 * before any is written, and reviewing a suite that already has far too
 * many. It is the companion of the `what-makes-a-test-real` guide, which
 * used to hand the reader `test-an-ai-built-app` (the guide beside it still
 * does, and that is the right skill for that guide: it builds a project's
 * first test, where this one decides which tests are worth building).
 * Ordered by Alex directly on 7 Dec 2026 — "first, update this skill on the
 * skill article and update the article; we have a skill for this as well" —
 * with his same-day ruling that the skill is useful for writing tests as
 * well as for reviewing them.
 *
 * The other three skills are republished unchanged under this tag, so
 * bumping the constant moves all four download links at once and leaves no
 * link pointing at `v2.1.0`.
 *
 * NOT YET CONFIRMED LIVE, same caveat as every prior bump: this is written
 * before the tag exists in `claude-skills`. Its PR is open
 * (Alexgub84/claude-skills#17, branch `feat/test-strategy-1.0.0`) and is
 * neither merged, tagged nor released. Until `v2.2.0` is tagged there and
 * all four assets confirmed to return HTTP 200, every download link on the
 * site points at a release that 404s. That is why the guide this change
 * belongs to stays `draft: true`: nothing a reader can reach today links to
 * a missing file. Tagging is gated separately on review and merge, not on
 * this change.
 *
 * Previous: `v2.1.0`, tagged and released 2026-12-07 with three assets
 * (confirmed by the release itself) — `meta-whatsapp-cloud-api` 2.1.0, a
 * preflight the skill runs against the business website before opening the
 * verification wizard.
 */
const VERSION = "2.2.0";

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
