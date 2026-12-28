/**
 * Shared JSON-LD identity for the business, consumed by both `SEOHead.astro`
 * (about/terms/privacy-sasha via `Layout.astro`) and every page in the
 * homepage design system (`index.astro`, `app-publishing.astro`, … via
 * `HomeDocumentShell.astro`). One `@id` everywhere so Google resolves one
 * entity, not two that disagree.
 *
 * `sameAs` holds only profiles found in Alex's own records (issue #343).
 * None may be guessed or invented (issue #74).
 */

export const SOCIAL_PROFILES = [
  "https://www.facebook.com/alex.guberman.1",
  "https://x.com/AlexGuberman",
  "https://github.com/Alexgub84",
];

/** Fallback site origin used when `Astro.site` is unset (e.g. local dev without
 *  `site` configured in astro.config.mjs). Exported once so callers don't each
 *  repeat the literal (issue #82, round 2). */
export const DEFAULT_SITE_ORIGIN = "https://handinhandai.com";

/** `Astro.site` is a `URL | undefined`; this resolves it to a concrete `URL`
 *  using the shared fallback above. */
export function resolveSite(astroSite: URL | undefined): URL {
  return astroSite ?? new URL(DEFAULT_SITE_ORIGIN);
}

export interface OrganizationSchemaBase {
  "@context": "https://schema.org";
  "@type": "ProfessionalService";
  "@id": string;
  name: string;
  alternateName: string;
  url: string;
  logo: string;
  sameAs: string[];
}

export function buildOrganizationSchema(siteOrigin: string): OrganizationSchemaBase {
  const origin = siteOrigin.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${origin}/#organization`,
    name: "handinhand",
    alternateName: "HandInHandAI",
    url: `${origin}/`,
    logo: `${origin}/icon-512.png`,
    sameAs: SOCIAL_PROFILES,
  };
}

export function buildWebSite(siteOrigin: string): Record<string, unknown> {
  const origin = siteOrigin.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    name: "HandInHandAI",
    url: `${origin}/`,
    publisher: { "@id": `${origin}/#organization` },
  };
}

/** Home, then "all guides" for a guide, then the page itself under its title
 *  cut before " | ". `pageUrl` is the page's canonical. */
export function buildBreadcrumb(siteOrigin: string, pageUrl: string, title: string): Record<string, unknown> {
  const origin = siteOrigin.replace(/\/$/, "");
  const guide = /^\/articles\/[^/]/.test(new URL(pageUrl).pathname);
  const trail = [
    { name: "HandInHandAI", item: `${origin}/` },
    ...(guide ? [{ name: "כל המדריכים", item: `${origin}/articles/` }] : []),
    { name: title.split(" | ")[0], item: pageUrl },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((entry, i) => ({ "@type": "ListItem", position: i + 1, ...entry })),
  };
}

/** JSON for a `<script type="application/ld+json">`: no raw `<`, so data text
 *  cannot close the tag, and it parses back to the same value. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
