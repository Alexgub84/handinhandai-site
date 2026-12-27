# Order 332-c: apply the council ruling to the workshop drawing

Issue: #332. Continue the drawing of order 332-b: Claude Design https://claude.ai/artifact/CB8Yfa8bkRrob1uFmSNnrz, local copy `local/design/workshop-page-v3/` (`gen.py`, `shoot.mjs`, `project/`, `prev/page.html`). Republish the same drawing; do not create a second one. No file under `src/`, `functions/`, `public/`, `tests/` changes. No commit.

## Sources
- The rulings to apply: `docs/council/2026-12-27-workshop-page-goals.md`, sections `## Synthesis` and `## Ruling` at the end (eight numbered rulings). The seats' answers above them are material for wording only; any replacement that adds a fact (what the agent does, costs, timing of the preparation meeting, "leave with a finished system") is refused.
- His words and standing rulings: `docs/decisions/DECISIONS.md`, the three entries of 2026-12-27. Order 332-b's rulings still hold.

## What changes in the drawing
Exactly the eight rulings. In addition: the phone board is redrawn in the new phone order (ruling 2) with the bottom bar (price, jump to dates) visible; the first phone screen still shows promise, the new explaining line, his photo, "up to 8", sign-up button. Keep: "אקסקלוסיבית", the line `דברו ישירות עם אלכס` exactly, Claude Code in Hebrew letters, no em dash anywhere in the Hebrew, no "not every dream" line, dates and their marks as today.

## Method
Load `alex-voice`, then `hebrew-voice`; every changed Hebrew line goes through the AI check. Capture 390px and 1440px again into `shots/` (keep the old captures as `shots/before-council-*.png`), look at both, fix what a person would call broken. Also write `local/design/workshop-page-v3/COPY.md`: every Hebrew string of the final drawing, section by section in desktop order, with the phone order listed once at the top. This file is what the page will be built from.

## Acceptance (what would make it fail)
- The 390px full-page capture shows the sections in the ruled phone order, and no "עוד לא צולם" box at either width.
- Take-home list has three items. `grep -c "באופן מקצועי\|הוראות אחרונות\|—" prev/page.html` is 0.
- Document scrollWidth equals 390 at 390px.

## Limits
Stop at 150 turns. Return at most 1,500 tokens: capture paths, the final section list for desktop and for phone, any ruling not met, and the path of COPY.md. Close with: Not done, Risk.
