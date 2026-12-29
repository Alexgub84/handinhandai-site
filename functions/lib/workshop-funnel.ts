// The /workshops card on /stats (issue #336): where visitors stop, what they
// press and what they leave alone, and how many sign-ups were opened and sent.
//
// The lists are kept by hand, like GUIDES in stats.ts, because an edge function
// cannot read the page. A new section or button on src/pages/workshops.astro
// goes here; workshop-funnel.test.ts fails until it does.

import { escape } from './private-page.ts';

export const WORKSHOP_PATH = '/workshops';

/** In the order they stand on the page. */
export const SECTIONS = [
  'workshop-hero',
  'workshop-who',
  'workshop-teacher',
  'workshop-take',
  'workshop-evening',
  'workshop-seat',
  'workshop-faq',
  'workshop-closing',
] as const;

export const SIGNUP_ERRORS = ['dateId', 'full', 'name', 'phone', 'email', 'consent', 'failed'].map(
  (key) => `workshop-signup-error-${key}`,
);

const SUCCESS_SECTION = 'workshop-signup-success';

/** Every label the page can send, without the date some of them end in. */
export const BUTTONS = [
  'workshops-nav-who',
  'workshops-nav-take',
  'workshops-nav-evening',
  'workshops-nav-faq',
  'workshop-seat-header',
  'workshop-seat-hero',
  'workshop-hero-video',
  'workshops-examples',
  'workshops-video-talk',
  'workshops-guide-app-got-tangled',
  'workshops-guide-test-an-ai-built-app',
  'workshops-guide-what-makes-a-test-real',
  'workshops-skills',
  'workshops-video-build',
  'workshops-date',
  'workshop-buy-card',
  'workshop-signup-close',
  'workshop-signup-field-name',
  'workshop-signup-field-phone',
  'workshop-signup-field-email',
  'workshop-signup-field-consent',
  'workshop-signup-privacy',
  'workshop-signup-submit',
  'workshop-signup-retry',
  'workshop-ask-card',
  'workshop-ask-thanks',
  'workshops-faq-own-project',
  'workshops-faq-no-code',
  'workshops-faq-videos',
  'workshops-faq-not-finished',
  'workshops-faq-running-cost',
  'workshops-faq-cancel',
  'workshop-buy-closing',
  'workshop-ask-closing',
  'workshop-bar-to-dates',
] as const;

/**
 * A label without its `-2026-12-30` or `-none` ending. Stripped in SQL, before
 * counting, so a visit that pressed on two dates is one session.
 */
export const BUTTON_SQL = `CASE
  WHEN substr(label, -10) GLOB '20??-??-??' THEN substr(label, 1, length(label) - 11)
  WHEN substr(label, -5) = '-none' THEN substr(label, 1, length(label) - 5)
  ELSE label END`;

/** Sessions that opened the sign-up form, and that pressed send in it. */
export const SIGNUP_SQL = `
  COUNT(DISTINCT CASE WHEN label GLOB 'workshop-buy-card*' OR label GLOB 'workshop-buy-closing*'
    THEN session END) AS opened,
  COUNT(DISTINCT CASE WHEN label GLOB 'workshop-signup-submit*' OR label GLOB 'workshop-signup-retry*'
    THEN session END) AS pressed`;

const DEPTH_BUCKETS = ['90-100%', '75-89%', '50-74%', '25-49%', '0-24%'] as const;

export interface WorkshopCardData {
  readonly arrived: number;
  /** Already ordered, most sessions first. */
  readonly sources: ReadonlyArray<{ source: string; sessions: number }>;
  readonly sections: ReadonlyMap<string, { reach: number; medianSeconds: number | null }>;
  readonly depth: ReadonlyMap<string, number>;
  readonly presses: ReadonlyMap<string, { presses: number; sessions: number }>;
  readonly opened: number;
  readonly pressedSend: number;
}

// A phone has room for one short label and two numbers; the full name is the title.
const MAX_LABEL = 22;

const tr = (label: string, ...cells: Array<string | number>): string => {
  const plain = label.replace(/^workshops?-(signup-)?/, '');
  const short = plain.length > MAX_LABEL ? `${plain.slice(0, MAX_LABEL - 1)}…` : plain;
  const title = short === label ? '' : ` title="${escape(label)}"`;
  const nums = cells.map((c) => `<td class="num">${escape(c)}</td>`).join('');
  return `<tr><td class="label"${title}>${escape(short)}</td>${nums}</tr>`;
};

const table = (title: string, heads: string[], rows: string[]): string => {
  const head = heads.map((h, i) => `<td class="${i ? 'num' : 'label'}"><b>${h}</b></td>`).join('');
  return `<h2>${title}</h2><div class="scroll"><table><tr>${head}</tr>${rows.join('')}</table></div>`;
};

export function renderWorkshopCard(data: WorkshopCardData): string {
  /** The count with its share of arrived; with nobody arrived, the count alone. */
  const withShare = (n: number): string =>
    data.arrived ? `${n} (${Math.round((n / data.arrived) * 100)}%)` : `${n}`;
  const reachOf = (id: string): number => data.sections.get(id)?.reach ?? 0;
  const pressRow = (label: string): string => {
    const p = data.presses.get(label);
    return tr(label, p?.presses ?? 0, withShare(p?.sessions ?? 0));
  };
  const pressHeads = ['Button', 'Presses', 'Sessions (%)'];
  const known = new Set<string>(BUTTONS);
  const other = [...data.presses.keys()].filter((label) => !known.has(label));

  return `<section id="workshops-funnel">
  <h2>Workshops funnel</h2>
  <p class="note">The page was rebuilt on 27-28 Dec, so older section names are not counted. On a wide screen the sign-up card sits beside the text, so its reach is not a scroll step. A visitor who came through another page of the site reads as "direct". The video buttons are not on the page while no video is set.</p>
  <div class="scroll"><table>${tr('arrived', data.arrived)}</table></div>
  ${table('Came from', ['Source', 'Sessions'], data.sources.map((s) => tr(s.source, s.sessions)))}
  ${table(
    'Reached, in page order',
    ['Section', 'Sessions (%)', 'Median s'],
    SECTIONS.map((id) => tr(id, withShare(reachOf(id)), data.sections.get(id)?.medianSeconds ?? '-')),
  )}
  ${table(
    'How far they scrolled',
    ['Depth', 'Sessions'],
    DEPTH_BUCKETS.map((bucket) => tr(bucket, data.depth.get(bucket) ?? 0)),
  )}
  ${table(
    'Sign-up',
    ['Step', 'Sessions (%)'],
    [
      ['opened the form', data.opened] as const,
      ['pressed send', data.pressedSend] as const,
      ['sent', reachOf(SUCCESS_SECTION)] as const,
      ...SIGNUP_ERRORS.map((id) => [id, reachOf(id)] as const),
    ].map(([label, n]) => tr(label, withShare(n))),
  )}
  ${table('Buttons', pressHeads, BUTTONS.map(pressRow))}
  ${other.length ? table('Other presses', pressHeads, other.map(pressRow)) : ''}
</section>`;
}
