/**
 * Single source of the WhatsApp number for every entry point on the site.
 * Alex's personal number, supplied 2026-11-30 — swap here and nowhere else.
 */
const WHATSAPP_NUMBER = "972546340926";

/** E.164 digits without the leading "+", for places that already expect that shape. */
const WHATSAPP_E164 = WHATSAPP_NUMBER;

/** Local 0-prefixed form, e.g. "0546340926" — derived, never retyped. */
const LOCAL_DIGITS = `0${WHATSAPP_NUMBER.slice(3)}`;

/** Formatted "05X-XXX-XXXX" display, derived from the local digits. */
const PHONE_DISPLAY = `${LOCAL_DIGITS.slice(0, 3)}-${LOCAL_DIGITS.slice(3, 6)}-${LOCAL_DIGITS.slice(6)}`;

/** Default greeting prefilled in the WhatsApp composer from homepage CTAs. */
export const waGreeting = "היי אלכס, הגעתי מהאתר";

/** Build a wa.me link with optional custom prefilled text (falls back to the greeting). */
export const waLink = (text?: string): string =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent((text ?? "").trim() || waGreeting)}`;

/**
 * Sasha's WhatsApp number — the Meta-verified business line already on file
 * for Meta Business Verification (same digits as `legal.businessPhoneTel`
 * below). Supplied by Alex, 15 Dec 2026, issue #81, manager ruling 3 (read
 * from the Meta API that day): "972545053620" (display +972 54-505-3620,
 * verified name "Hand In Hand AI"). Swap here and nowhere else.
 */
export const SASHA_WHATSAPP_NUMBER = "972545053620";

/** Default greeting prefilled when someone writes to Sasha from the site. */
export const sashaWaGreeting = "היי סשה, הגעתי מהאתר של אלכס";

/** Build a wa.me link to Sasha with optional custom prefilled text (falls back to the greeting). */
export const sashaWaLink = (text?: string): string =>
  `https://wa.me/${SASHA_WHATSAPP_NUMBER}?text=${encodeURIComponent((text ?? "").trim() || sashaWaGreeting)}`;

/** Legal identity for Meta Business Verification — must match Business Manager + tax documents character-for-character. */
export const legal = {
  brand: "handinhand (Hand In Hand AI)",
  legalName: { he: "אלכס גוברמן", en: "Alex Guberman" },
  /** Surname-first order — Meta Business Verification's phone-route check
   * matches the registered business name as this literal string
   * ("גוברמן אלכס"), not the given-name-first form above. Added 2026-12-05
   * for the homepage footer so the site states the exact registered name. */
  legalNameReversed: { he: "גוברמן אלכס" },
  osekType: { he: "עוסק פטור", en: "Sole proprietor (Osek Patur)" },
  osekNumber: "323227199",
  city: { he: "רמת גן", en: "Ramat Gan" },
  /** Full address is published only on /about and the privacy identity block — never in footers. */
  address: { he: "האשל 8, רמת גן", en: "Ha'Eshel 8, Ramat Gan" },
  /** Deliberately NOT derived from WHATSAPP_NUMBER above — this is the business
   * line on file with Meta Business Verification and the tax documents, and
   * must keep matching them character-for-character regardless of what
   * number the site's WhatsApp CTAs point at. See manager ruling 2,
   * 2026-11-29 (whatsapp-personal-number work order). */
  businessPhoneDisplay: "054-505-3620",
  businessPhoneTel: "+972545053620",
} as const;

export const siteContact = {
  email: "alexg@handinhandai.com",
  phoneDisplay: PHONE_DISPLAY,
  phoneTel: `+${WHATSAPP_E164}`,
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
  /** WhatsApp link with the default greeting — used by homepage CTAs. */
  whatsappCta: waLink(),
} as const;
