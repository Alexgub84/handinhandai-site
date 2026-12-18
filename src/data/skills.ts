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
 * The release currently live. `v2.4.0` carries `test-strategy` 1.1.0, the
 * corrections a third codebase forced on it: a product with no screen gets
 * the loop spelled for it (an inbound message is the gesture, the outbound
 * message or the next stored state is the second read), the import matcher
 * accepts both quote styles and `require()`, test helpers are dropped
 * before a module counts as shared, the orphan check reads a repository's
 * own folder-named convention, and the scenario sweep counts inbound
 * handlers so a screenless product is not reported as having no behaviour.
 * Every one of those previously produced a confident zero rather than an
 * error. Ordered by Alex directly on 8 Dec 2026 — "update the skill to be
 * complete and upload it to the site."
 *
 * **It is `v2.4.0` and not `v2.3.0` because `v2.3.0` was already taken.**
 * That tag was cut earlier the same morning for the Meta skill's
 * stuck-in-review section (issue #269), before this skill's own PR merged,
 * so `test-strategy` 1.1.0 is not in it. A release is immutable by design
 * and is never re-cut over an existing tag; the next number is the only
 * correct answer, and this comment exists so the gap in the sequence does
 * not read as a mistake later.
 *
 * The other three skills are republished unchanged under this tag, so
 * bumping the constant moves all four download links at once and leaves no
 * link pointing at `v2.3.0`.
 *
 * CONFIRMED LIVE, 2026-12-08. Alexgub84/claude-skills#20 merged, `v2.4.0`
 * tagged, the Release workflow published it with all four assets, and each
 * of the four download URLs was checked with `curl -sIL` and answers HTTP
 * 200. The downloaded `test-strategy.zip` was opened: its `SKILL.md`
 * carries `version: "1.1.0"`, `last-walked: "2026-12-08"`, and the new
 * message-driven, `require()`, folder-named and read-only-door text.
 *
 * Previous: `v2.3.0`, tagged and released 2026-12-08 — the Meta skill's
 * "When the review stalls" section (issue #269). Before that `v2.2.0`,
 * 2026-12-07, which first added `test-strategy`.
 *
 * `v2.5.0` adds the fifth skill, `self-hosted-llm-setup` (issue #275),
 * paired with the `hebrew-model-on-rented-gpu` guide. A new skill is a
 * minor bump, ruled by the manager 2026-12-17. The other four skills
 * republish unchanged under this tag, same as every prior bump.
 *
 * CONFIRMED LIVE, 2026-12-17. `Alexgub84/claude-skills` tagged `v2.5.0`
 * and `self-hosted-llm-setup.zip` was checked with `curl -sIL` and answers
 * HTTP 200. The `hebrew-model-on-rented-gpu` article ships `draft: false`
 * in the same PR as this bump, per issue #275, Ruling 9.
 *
 * `v2.6.0` republishes `self-hosted-llm-setup` at `1.1.0`: five lessons
 * folded in from the 16-18 Dec onprem-ai runs (a context ceiling is a hard
 * wall, hibernation not persisting a second workload's install, a bulk
 * dependency install silently un-pinning a package, a mesh VPN node
 * staying offline past a reasonable wait, and a tool-call parser returning
 * null `content` on an ordinary question), paired with the same update to
 * the `hebrew-model-on-rented-gpu` article (issue #278). The other four
 * skills republish unchanged under this tag.
 *
 * CONFIRMED LIVE, 2026-12-18. `Alexgub84/claude-skills` tagged `v2.6.0`
 * and `self-hosted-llm-setup.zip` was checked with `curl -sIL` and answers
 * HTTP 200.
 */
const VERSION = "2.6.0";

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
  "self-hosted-llm-setup": {
    name: "self-hosted-llm-setup",
    description:
      "אותו תהליך שבמדריך הזה — משכירת כרטיס GPU ועד בדיקת העשן, בדיקת האיכות וההרדמה בסוף — ארוז כקובץ אחד ש־Claude מבצע שלב אחרי שלב.",
  },
} as const satisfies Record<string, SkillEntry>;

export type SkillKey = keyof typeof SKILLS;

/** The one function that knows the release-asset URL shape. */
export function skillAssetUrl(key: SkillKey): string {
  return `https://github.com/${SKILLS_REPO}/releases/download/v${VERSION}/${key}.zip`;
}

/** Exposed for the install page's dated line and disclosures. */
export const skillsVersion = VERSION;
