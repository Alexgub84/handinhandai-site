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
 * The release currently live. `v2.1.0` moves `meta-whatsapp-cloud-api.zip`
 * to the skill's own 2.1.0 (`metadata.version` in its `SKILL.md`,
 * `last-walked: 2026-12-07`, read via `git show` on
 * `origin/feat/meta-whatsapp-cloud-api-2.1.0` in `~/Projects/claude-skills`):
 * the skill now runs a preflight script against the business website
 * itself (checking the exact facts Meta's own crawler and the wizard will
 * ask about) before opening the verification wizard, instead of handing
 * the reader a checklist to go verify by hand — Alex's 7 Dec 2026 ruling.
 * `store-publishing.zip` and `test-an-ai-built-app.zip` are republished
 * unchanged under this tag, so bumping the constant moves all three
 * download links at once and leaves no link pointing at `v2.0.0`.
 *
 * NOT YET CONFIRMED LIVE. Same caveat as the prior bump's comment: this
 * was written before the tag exists in `claude-skills` — its PR is pushed
 * (`feat/meta-whatsapp-cloud-api-2.1.0`) but not yet merged, tagged, or
 * released. Bumping this constant now means the three download links on
 * the site (the hand-off card on every skill-carrying guide, and
 * `/install-skill`) point at a release that 404s until `v2.1.0` is tagged
 * in `claude-skills` and the three assets confirmed to return HTTP 200.
 * That tagging/release step is gated separately (PR review and merge,
 * not this change) and must happen before this deploys, or the links
 * break for every reader who clicks one in between.
 *
 * Previous: `v2.0.0`, confirmed 2026-12-06 — `test-an-ai-built-app` v2:
 * thirteen steps instead of eleven, an explicit login/session step and an
 * explicit hand-back step (the scenario registry).
 */
const VERSION = "2.1.0";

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
