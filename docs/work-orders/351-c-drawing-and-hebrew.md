# 351-c: draw the new /plumbing blocks in Claude Design, with their Hebrew (issue #351)

Purpose and reader: an owner of a plumbing or installation company who tapped a Facebook video ad on his phone and lands on /plumbing. He should see proof (a client's words), who he will talk to, how a project starts and what the system does today, then write to Alex on WhatsApp.

Source: Alex's words, docs/decisions/DECISIONS.md entries "2026-12-30 (third)" and "(fourth)". Read them first. Background and file map: docs/work-orders/351-a-plumbing-page-before-ad.md (read "Design drawing", "Photo and two lines", the agreement table, "Anonymity rules").

## What to produce
No repo source file changes. No hand-written CSS into the site.
1. In the Claude Design project "Hebrew plumbing landing page" (https://claude.ai/design/p/fa0b0e02-3d59-406d-8a17-b483f913f8d0), in Alex's Brave with the Claude extension: first bring the specimen level with the live page (copy from `src/data/plumbing.ts`), then add the new blocks, at phone width (390) and desktop width. If Claude Design is not authorised or the extension is not attached: stop and report that one line. Never click a sign-in button, never open another browser.
2. Export to `local/design/plumbing-page-v2/` with a `COPY.md` holding every new Hebrew string, and screenshots of the specimen at 390 and 1440.

## Rulings (settled, do not reopen)
- Block order: header; hero (headline, NEW line under the headline, WhatsApp button with the who-answers line, NEW one strong recommendation line, scroll-to-film button); orders chapter; operations chapter; NEW feature list; NEW about Alex; NEW how a project starts; closing (closing line, NEW full recommendation: picture, full text typed under it, attribution, then the WhatsApp button with the who-answers line).
- Feature list: Alex's order exactly, six "in use today" then five "in development", each item carrying its mark. "Works without reception, iPhone and Android" is drawn as he wrote it; a question about it is with him.
- "In development" wording must not overpromise: the contractor accounts are periodic bills, and the double-billing warning warns, it does not block; attendance is by location, not an hours clock; cost and profit is not promised as automatic.
- How a project starts: three steps (short call; Alex maps their orders and site checks; they get the adapted system). No number of weeks, no price, anywhere.
- About Alex: the photo `/home/alex-cutout.webp` and two lines; start from the byline and the vision line the workshop page uses (351-a gives the lines), adapted to this reader.
- Recommendation: a placeholder picture frame in a phone-screenshot proportion and placeholder text for now (the real covered picture and text arrive from Alex later). The client's text is shown as he wrote it and is NOT rewritten. Attribution exactly as Alex gave it in entry (third). The one strong line near the top button is a verbatim sentence from the client's text, picked later; draw its place and style.
- Line under the headline: draw its place with the sense "you ordered 40, the delivery note says 28"; final words wait for Alex.
- Buttons keep opening Alex's own WhatsApp; no new button.
- Every existing rule of the page holds: one short who-answers line, never a sentence; 16px minimum inputs; no control wider than its container; nothing that zooms on tap.
- Client anonymity: no client name, product name, price, contract term or date anywhere, including file names and alt text. Do not open or use the files ending `-image.png` in `~/.claude/uploads`.

## The Hebrew (one voice, Alex 2026-12-29)
Anything written under Alex's name: first `git -C ~/Projects/second-brain pull`, then read `knowledge/alex-voice/VOICE.md`, the Hebrew language file and `corrections.md` there. Then load the `alex-voice` and `hebrew-voice` skills. It must not sound AI-written or like translated English. Never write a voice rule anywhere else.

## Acceptance
1. The specimen opens in Claude Design and shows every block above at 390 and 1440; the two screenshots exist in `local/design/plumbing-page-v2/`. Look at them as a person would: nothing cut, nothing overflowing, RTL correct. Fails if any block in the ruling list is missing.
2. `COPY.md` holds every new string; `grep -i -E "שבוע|₪|ש\"ח"` over it returns nothing.
3. No file outside `local/design/plumbing-page-v2/` changed (`git status --short`).

## Limits
Stop at 150 turns and return what remains. Report at most 1,500 tokens: the specimen link, the export path, the acceptance results, what is not done, and the one decision the manager must make.
