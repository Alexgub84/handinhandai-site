# Order 332-b: the workshop page, rewritten and drawn in Claude Design

Issue: #332. Output: a Claude Design drawing of the whole /workshops page at phone and desktop width, plus its local copy under `local/design/workshop-page-v3/`. No file under `src/`, `functions/`, `public/`, `tests/` changes. No commit. Nothing in Sasha changes.

## Purpose and reader
A business owner arrives from Alex's marketing, sees his real face, understands in one screen what is promised and that the man is a real software engineer, reads a short clear process, and signs up. The page enrols people; it does not explain every detail.

## Sources, in order of authority
1. `docs/decisions/DECISIONS.md`: the two entries of 2026-12-27 about the workshop page (verbatim words and the nine rulings of the later one). The later entry wins where they differ.
2. `~/Projects/second-brain/knowledge/claude-code-workshop-offer.md`.
3. The first draft: `local/review/332-workshop-flow.html` (10 sections with Hebrew). Starting material, to be cut and sharpened, not kept as is.
4. The look to borrow from: `docs/decisions/DECISIONS.md` entry of 2026-12-22 (issue #291, AI Build Lab on Maven as main model and why), the existing drawing `local/design/workshop-page-v2`, and the live page's own styles. How a Claude Design drawing is made and delivered in this project: `docs/work-orders/311-signup-form-drawing.md` (follow its method and its delivery shape).

## Rulings (settled)
- Headline promise, one sentence, his: I teach you to build a system and the AI agent for your business. Nothing else is promised at the top. No "in one session" claim in the headline.
- At the top, beside the promise: his real face (a real photograph of Alex already in this repo or in the existing drawing; never a generated face), "exclusive, up to 8", and the sign-up button.
- Who he is, short and concrete: engineer, software developer, owner of a software company that builds applications, systems and AI agents for businesses, professional with Claude Code; his vision is to give business owners the tools to build for themselves. This flavour runs through the whole page.
- Who it is for: owners who want to build for themselves and want to learn first. Plain, short.
- What you get: the core (customer management, lead management, the AI agent on WhatsApp) and what lets you continue afterwards: the starter code, his instructions, the skills and the Claude Code instructions he uses as a developer.
- Process, four clear steps: mandatory one-hour online meeting (set up the tools, write a specification, he reviews it and you refine the scope together to what can be built in the workshop); the in-person workshop, up to 8, he guides each one; one hour one on one online to complete the build; the exclusive WhatsApp community of business owners who build their own systems, where he gives recommendations, tools and answers. The community is presented as something special, not a footnote.
- No "not every dream can be built" line anywhere.
- Questions section: few, clear, each answer two sentences at most. Keep running costs as the offer reference states them.
- Price card, dates list, sign-up form, buttons' behaviour: unchanged in function. Group size shown as up to 8. Dates and any "sold out" or places wording are shown exactly as the page shows them today; make no comment on them.
- Two video places stay as marked places (videos not recorded): one with "who I am", one with the process.
- Fewer sections than the first draft: aim for 7 or fewer between the top and the sign-up. Merge rather than add.
- Wording rules: Claude Code in Hebrew letters, as little Latin as possible, "WhoAnswersNote" line stays exactly `דברו ישירות עם אלכס`, input text at least 16px, no control wider than its container.

## Method
- Load `alex-voice` first, then `hebrew-voice`; Hebrew is written in Hebrew from his words; run the AI check on every line. Load `frontend-design` and `product-ui-taste` only if needed for layout decisions.
- Draw in Claude Design. If Claude Design is not authorised, stop and return exactly that; do not hand-write the page elsewhere as a substitute.
- Capture the drawing at 390px and 1440px (headless Chromium is allowed for this), look at both captures yourself and fix what a person would call broken (overflow, cramped text, face cropped, a button below the fold on the phone's first screen).
- Do not open anything in Alex's browser. Do not publish the drawing as shared or public.

## Acceptance (what would make it fail)
- The drawing's first phone screen shows: the promise sentence, his real face, "up to 8", a sign-up button. Checked on the 390px capture.
- `grep` of the drawing's Hebrew finds no "10" as group size, no "ערב אחד", no Latin "Claude Code" in running text.
- No horizontal scroll at 390px (measured: document scrollWidth equals viewport width).

## Limits
Stop at 150 turns; save what is done and return what remains. Return at most 1,500 tokens: the Claude Design URL, the local folder, the two capture paths, the final section list (one line each), and anything in the rulings you could not meet. Last: list places where the drawing departs from the first draft's facts. Close with two lines: Not done, and Risk.
