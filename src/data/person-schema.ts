import { SOCIAL_PROFILES } from "@/data/organization-schema";
import { legal } from "@/data/site-contact";

/**
 * Shared JSON-LD identity for the author, same `@id` everywhere an article
 * points at it (`author.@id` in `article-schema.ts`). `sameAs` is the same
 * list the business entity carries (`organization-schema.ts`, issue #343).
 */
export interface PersonSchemaBase {
  "@context": "https://schema.org";
  "@type": "Person";
  "@id": string;
  name: string;
  url: string;
  sameAs: string[];
}

export function buildPersonSchema(siteOrigin: string): PersonSchemaBase {
  const origin = siteOrigin.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${origin}/about#person`,
    name: legal.legalName.he,
    url: `${origin}/about`,
    sameAs: SOCIAL_PROFILES,
  };
}
