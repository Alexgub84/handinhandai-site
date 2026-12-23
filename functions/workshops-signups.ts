/**
 * /workshops-signups — who signed up for each workshop date (issue #304).
 *
 * Opens only with `STATS_TOKEN` as `?k=`, otherwise 404. Unlike /stats it does
 * not accept a Cloudflare Access header: nothing here verifies that JWT, and
 * these rows hold names and phones.
 */

import { workshop } from '../src/data/workshops.ts';
import { authorised, escape, notFound, PAGE_STYLE } from './lib/private-page.ts';

interface Env {
  REGISTRATIONS_DB?: D1Database;
  STATS_TOKEN?: string;
}

interface SignUpRow {
  date_id: string;
  name: string;
  phone: string;
  email: string;
  status: string;
  handoff: string;
  handoff_reason: string | null;
  created_at: number;
}

const israelTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jerusalem',
  dateStyle: 'short',
  timeStyle: 'short',
});

const plain = (body: string, status: number): Response =>
  new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

const dateSection = (date: string, rows: SignUpRow[]): string => `<section>
  <h2>${escape(date)}</h2>
  ${
    rows.length
      ? `<div class="scroll"><table>
    <tr><td><b>Name</b></td><td><b>Phone</b></td><td><b>Email</b></td><td><b>Status</b></td><td><b>Hand-off</b></td><td><b>Signed up</b></td></tr>
    ${rows
      .map(
        (row) =>
          `<tr><td dir="auto">${escape(row.name)}</td><td dir="ltr">${escape(row.phone)}</td><td dir="ltr">${escape(
            row.email,
          )}</td><td>${escape(row.status)}</td><td>${escape(
            row.handoff_reason ? `${row.handoff} (${row.handoff_reason})` : row.handoff,
          )}</td><td>${escape(israelTime.format(row.created_at))}</td></tr>`,
      )
      .join('')}
  </table></div>`
      : '<p class="empty">No sign-ups yet.</p>'
  }
</section>`;

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!authorised(request, { STATS_TOKEN: env.STATS_TOKEN })) return notFound();

  const db = env.REGISTRATIONS_DB;
  if (!db) return plain('Sign-ups database is not bound to this deployment.', 503);

  const params = new URL(request.url).searchParams;
  const previewOn = params.get('preview') === '1';

  try {
    const result = await db
      .prepare(
        `SELECT date_id, name, phone, email, status, handoff, handoff_reason, created_at FROM registrations
         WHERE env = 'live' OR ?1 = 1 ORDER BY created_at`,
      )
      .bind(previewOn ? 1 : 0)
      .all<SignUpRow>();
    const rows = result.results ?? [];
    const dates = [...new Set([...workshop.evenings.map((e) => e.date), ...rows.map((row) => row.date_id)])].sort();

    const toggle = new URLSearchParams({ k: params.get('k') ?? '' });
    if (!previewOn) toggle.set('preview', '1');

    const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Workshop sign-ups — handinhandai.com</title>
${PAGE_STYLE}
</head><body><div class="wrap">
<header>
  <h1>Workshop sign-ups — handinhandai.com</h1>
  <nav><a class="${previewOn ? 'on' : ''}" href="?${escape(toggle.toString())}">${
    previewOn ? 'preview rows: shown' : 'preview rows: hidden'
  }</a></nav>
</header>
<p class="note">Preview rows are hidden by default. Every status is listed. A registered person whose hand-off is not "sent" needs a message by hand. Times are Israel time.</p>
${dates.map((date) => dateSection(date, rows.filter((row) => row.date_id === date))).join('\n')}
<footer>Places sold by hand are not in this list.</footer>
</div></body></html>`;

    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  } catch (error) {
    console.error('[WORKSHOP_SIGNUPS]', error instanceof Error ? error.message : error);
    return plain('Sign-ups query failed. Check that the schema is applied.', 500);
  }
};
