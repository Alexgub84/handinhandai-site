# Work order 354-a: draw the next version of /plumbing (drawing only, the site does not change)

Issue 354. Model: sonnet. Stop at 150 turns: save what is done, return what remains. Final report at most 1,500 tokens; anything longer goes to a file and the report gives its path.

## Purpose and reader
The page is read on a phone by the owner of a plumbing or installation company (perhaps a small building company) who is not used to technology and arrived from a Facebook video ad or after a cold call. After reading he should want to write to Alex on WhatsApp. He must come away knowing: this man knows my day (orders, deliveries, apartment checks, defects); what I see is real and in daily use at a plumbing company; it is an example of what Alex built with one company, and he builds it to fit mine; what the first call asks of me.

## Alex's words (cite, never paraphrase from here)
`docs/decisions/DECISIONS.md`, entries 2026-12-30 (third), (fifth), (seventh), (eleventh), (twelfth), (fourteenth). His sentences are goals, not copy to place.

## Read first
- `docs/work-orders/354-START-HERE.md` (what the owner's read found, the proposed structure).
- Private, on this Mac: `~/Projects/second-brain/projects/building-industry-team-offering/research/plumbing-page-2026-12-30/` (`research.md`, `plumber-read.md`, `page-copy-as-live.md`, `recommendation-text.txt`).
- Voice, before any Hebrew: `git -C ~/Projects/second-brain pull`, then `knowledge/alex-voice/VOICE.md`, its Hebrew language file and `corrections.md`. Load the `alex-voice` and `hebrew-voice` skills. The Hebrew must not sound translated or machine-written.
- The drawing the live page was built from: `local/design/plumbing-page-v2/` in the main checkout (`copy.json`, `gen.py`, `shoot.mjs`).

## What to make
A new folder `local/design/plumbing-page-v3/` in the main checkout (ignored by git), started as a copy of v2 and its generator, holding the whole page as one HTML drawing in the same design system (same colours, type and components as v2; no new look invented), its strings in `copy.json` and listed in `COPY.md`, and full-page pictures at 390 and 1280 wide in `local/review/354/drawing/`.

Sections, in this order (purpose of each; settled, do not reorder or add):
1. First screen: his problem (ordered 40, the delivery note says 28) with Alex's face and name, and the WhatsApp button.
2. One sentence from a peer: the client's sentence that opens the recommendation, whole, word for word.
3. His day in three or four moments (order, delivery, apartment check, defect).
4. Deliveries: the shortage caught the same minute, with a picture that shows exactly that.
5. Apartment checks: a defect opened with a photo, the fix sent for approval.
6. His crew can use it on site.
7. Built with a plumbing company, fitted to yours: the example framing of entry (fourteenth). Stated plainly here, after he has seen the screens; not in the headline, not as an apology, and not as a product for sale.
8. Who you talk to (Alex, photo, two lines).
9. How it starts and what the first call asks of him.
10. Short answers: price, company size, "I work in Excel", my workers, what is not built yet.
11. The recommendation once in full (the covered picture, the whole text typed under it, the signature Alex gave), then the closing button.
The list of features not built yet becomes "what can be added for you", low on the page.

## Rulings
- The recommendation text is the client's own words, never rewritten. It appears in full once, plus the one sentence in section 2. Not three times.
- No number of weeks and no price anywhere. The price answer says Alex gives it on the call.
- Every claim on the drawing is supported by `page-copy-as-live.md`, `research.md` or the decisions record. A claim with no support is not written; it is listed in the report as a question.
- Pictures and films: only the ones already on the live page. Where the structure needs a picture that does not exist (for example the 40 against 28 shortage screen), draw a clearly marked placeholder box that names the real capture needed. Never draw a fake app screen.
- Every WhatsApp button keeps Alex's own number and the one line beside it, exactly as live (`WhoAnswersNote`).
- Phone faults from the owner's read are fixed in the drawing: the floating WhatsApp button covers no text, the play button covers no film title, text inside app pictures is readable at 390.
- Right to left: `lang="he"`, `dir="rtl"`, logical properties. Inputs 16px or more, `touch-action: manipulation`, no zoom lock.
- No name from `local/forbidden-names.txt` in any file, file name or string.
- Out of scope: anything under `src/`, `public/`, `functions/`, `tests/`; any commit; publishing or opening any page; the stats page; the ad itself.

## Acceptance (each can fail)
1. `grep -r -i -f local/forbidden-names.txt local/design/plumbing-page-v3 local/review/354/drawing` prints nothing (fails if a forbidden name slipped in).
2. A headless check of the drawing at 390 wide reports `document.documentElement.scrollWidth <= 390` and font size of every input at 16px or more (fails on sideways scroll or a zooming field).
3. Full-page pictures exist at 390 and 1280, and you have opened each and judged it as the reader would: nothing covered, nothing cut, the eleven sections present in order (fails if a section is missing or a button covers text). Say what you saw.

## Report
Paths of the drawing and the pictures; the three acceptance results; claims left out for lack of support; placeholders and the real capture each needs; other places with the same faults you saw and left; a "Not done" line.
