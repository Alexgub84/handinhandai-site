/** Course and FAQPage JSON-LD for /workshops (issue #336). A fact that is null is left out. */
import { buildOrganizationSchema } from "../data/organization-schema.ts";
import { buildPersonSchema } from "../data/person-schema.ts";
import { cancelQuestion, faqs, priceIncludesVat, workshopName, type Evening, type Workshop } from "../data/workshops.ts";

/** `+02:00` or `+03:00`, read at noon UTC, clear of the night-time clock change. */
function israelOffset(date: string): string {
  const zone = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", timeZoneName: "longOffset" })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find((part) => part.type === "timeZoneName")!.value;
  return zone.replace("GMT", "");
}

export function buildWorkshopSchema(
  workshop: Workshop,
  siteOrigin: string,
  description: string,
  today: string,
): { course: Record<string, unknown>; faq: Record<string, unknown> } {
  const origin = siteOrigin.replace(/\/$/, "");
  const { seats, priceIls } = workshop;
  /* Sasha's free text goes into a <script> tag that the shell does not escape. */
  const text = (value: string | null): string | null => value?.replaceAll("<", "‹") ?? null;
  const venue = text(workshop.venue);
  const cancellation = text(workshop.cancellation);
  const { "@context": _context, ...instructor } = buildPersonSchema(origin);
  const at = (date: string, time: string): string => `${date}T${time}:00${israelOffset(date)}`;
  /* shortcut: dates, seats and SoldOut are as of the last production build; the live
     count from /api/workshops/seats does not reach the markup. Revisit if a full date
     stays advertised between builds. */
  const instance = (e: Evening): Record<string, unknown> => ({
    "@type": "CourseInstance",
    courseMode: "Onsite",
    startDate: at(e.date, e.startTime),
    ...(e.endTime === null ? {} : { endDate: at(e.date, e.endTime) }),
    instructor,
    ...(venue === null ? {} : { location: { "@type": "Place", name: venue, address: venue } }),
    ...(seats === null ? {} : { maximumAttendeeCapacity: seats }),
    offers: {
      "@type": "Offer",
      ...(priceIls === null
        ? {}
        : {
            price: priceIls,
            priceCurrency: "ILS",
            priceSpecification: {
              "@type": "PriceSpecification",
              price: priceIls,
              priceCurrency: "ILS",
              valueAddedTaxIncluded: priceIncludesVat,
            },
          }),
      availability: `https://schema.org/${e.soldOut ? "SoldOut" : "InStock"}`,
      url: `${origin}/workshops/`,
    },
  });
  const instances = workshop.evenings.filter((e) => e.date >= today).map(instance);
  const questions = [...faqs, ...(cancellation === null ? [] : [{ q: cancelQuestion, a: cancellation }])];

  return {
    course: {
      "@context": "https://schema.org",
      "@type": "Course",
      name: workshopName,
      alternateName: "קורס קלוד קוד פרונטלי",
      description,
      inLanguage: "he",
      provider: { "@id": buildOrganizationSchema(origin)["@id"] },
      ...(instances.length === 0 ? {} : { hasCourseInstance: instances }),
    },
    faq: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: questions.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  };
}
