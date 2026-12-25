// The workshop's facts for Sasha (issue #319): public, no personal data, built
// from the same data file the page reads. Baked in at deploy time.

import {
  after,
  before,
  bring,
  cancelQuestion,
  during,
  faqs,
  included,
  priceIncludesVat,
  takeHome,
  workshop as settings,
  workshopName,
  type Workshop,
} from '../../../src/data/workshops.ts';
import { json } from '../../lib/registrations.ts';

export function handleFacts(deps: { workshop?: Workshop } = {}): Response {
  const workshop = deps.workshop ?? settings;
  const { priceIls, venue, cancellation } = workshop;
  return json(
    {
      version: 1,
      name: workshopName,
      // A constant, so a preview never hands out its own address.
      pageUrl: 'https://handinhandai.com/workshops/',
      priceIls,
      priceIncludesVat,
      groupSize: workshop.seats,
      venue,
      cancellation,
      // Field by field: an evening holds settings that are not public.
      workshops: workshop.evenings.map((e) => ({
        date: e.date,
        startTime: e.startTime,
        endTime: e.endTime,
        soldOut: e.soldOut,
        prep: e.prep ?? null,
      })),
      included,
      takeHome: takeHome.items,
      before,
      during,
      after,
      bring,
      faqs: [
        ...faqs.map(({ q, a }) => ({ q, a })),
        ...(cancellation === null ? [] : [{ q: cancelQuestion, a: cancellation }]),
      ],
    },
    200,
  );
}

export const onRequestGet: PagesFunction = () => handleFacts();
