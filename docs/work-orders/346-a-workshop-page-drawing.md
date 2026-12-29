# Draw the workshop page for the owner who started with Claude Code and got stuck (order 346-a)

Issue: #346. Output: an updated Claude Design drawing of the whole /workshops page at phone (390) and desktop (1440), plus its local copy under `local/design/workshop-page-v3/`. No file under `src/`, `functions/`, `public/`, `tests/`, `db/` changes. No commit, push or deploy. Nothing in Sasha changes.

## Intent
A business owner who started building with Claude Code and got stuck recognises himself on the first screen, learns he may bring what he started and that Alex reviews it first, sees proof that Alex teaches this, and knows what happens after he signs up. The promise, the price, the group of 8, the section order and the sign-up form stay as they are.

## His words (verbatim; do not rebuild a ruling from the summaries below)

### DECISIONS.md:415 2026-12-27 (later), the workshop page: the promise, the community, the look
> Alex, 27 Dec 2026, verbatim: "Okay, so I give you instructions and you save them for this project and you comply. First, I decide how to write dates. If I write something sold out or something is not full, it's my decision. I don't need you to be my moral compass. So we'll update the dates. We need to move the dates forward. We'll do it later. Now, about the promise. I give you the core of my intention. You need to restructure this and to apply my instructions in the way it's looked. I'm not a designer. So what I promise, it's I teach you to build a system and the AI agent for your business. This is it. Now, about the question later, you write yes, it's and you join exclusive WhatsApp community for business owners who build their own systems, where I give recommendation, I give tools, and I answer questions. So people need to understand that this is what's special. And yes, I review their specification before, and I tighten so it will be like what can be done on the workshop. I don't need to give every detail here. I want to enroll people. So later we'll talk about what's possible to do for the what's possible or not from the specification. So I don't know how to say that it's not all the dreams, but I will talk about it later. So you may write that the create specification and we refine the scope for what's possible to do on the workshop, but we need to make sure that I guide people. It's an exclusive max 8 people workshop, so I teach them how to work, and the code I give them, the beginning code I give them, and instructions I give them, this is what can allow them to continue building, because I give them the skill I use as a developer and the instruction for Claude Code I use as a developer. So you need to wrap it all up, and the process and open questions should be very clear. So I need you to go. We already have other workshop landing pages example. So I need you to take elements for this example, and it should be very straightforward. Like, I'm gonna do some marketing. Person need to read to see my face, my real face, explanation, like to have a feeling that I'm an engineer, I'm a software developer, I'm owner of software. We build applications and systems agents for businesses. I'm professional with working with Claude Code, and that my vision is to give tools for business owners to build for themselves. This is my vision, and it's all need to be in this flavor and this color."

### DECISIONS.md:428 2026-12-27 (third), the workshop drawing approved unseen; run it through other AIs, goals first
> Alex, 27 Dec 2026, verbatim: "I'm not available to see it right now, but I'm approved, and you've got my goals, so you can take this and to run through other AIs, and you need to deliver my goals first, so it will be clear what I want to be accomplished and how to implement this with a structure and then with the writings."

### DECISIONS.md:440 2026-12-27 (sixth), "סדנת בוטיק" instead of exclusive
> Alex, 27 Dec 2026, verbatim: "סדנת בוטיק / Instead of exclusivity, let's use this one. I think in Hebrew it goes better."
> Ruling (his): the workshop is called סדנת בוטיק wherever the page said אקסקלוסיבית about the workshop or the group (the chip at the top, the closing line). The word אקסקלוסיבית leaves the page. Manager reading for the community block, which cannot be "a boutique workshop": its heading says whose community it is, from his own words of the same day ("WhatsApp community for business owners who build their own systems"); reported to him. Same change in the Claude Design drawing and in the offer reference.

### DECISIONS.md:444 2026-12-27 (seventh), the group for the workshop is 8
> Alex, 27 Dec 2026, verbatim: "No, so I'm this. The group for the workshop it's 8."
> Context: his reply to the open question "the page takes the group size from Sasha, which still says 10; wait for 8, or go live now".

### DECISIONS.md:485 2026-12-28 (ninth), walk the live site as a business owner who needs the workshop
> Alex, 28 Dec 2026, spoken on a call, as transcribed (speech recognition; "Cloud Code" is Claude Code): "I need you to open the site. To walk over it in different scenarios. And to think like you business owner. And review two things. One, information that you see. And what's missing for you as business owner. So you say like, oh my God, I need this workshop. And business owner that I expect is the person who like doing stuff with Cloud Code, but needs some help and willing to pay. And I need you to cover what's missing and then deliver to me. Then I ask you, so what is your recommendation?"

### DECISIONS.md:489 2026-12-28 (tenth), he asked for the recommendation on the workshop page
> Alex, 28 Dec 2026, verbatim: "recommendation."
> Context: his reply after the report of what is missing on /workshops for a business owner who already works with Claude Code, needs help and will pay (entry ninth).

### DECISIONS.md:494 2026-12-28 (eleventh), a participant may bring his own project, after Alex reviews it; the professional starter is part of the promise
> Alex, 28 Dec 2026 (late evening), typed, verbatim: "Yes but we need to review it / We give a professional startee and this is anoart of the success we oromise"
> Context: his reply to "may a participant bring a project he started himself? I recommend yes: the prep meeting, where you review his specification, decides if he continues his own or starts from your base. Your answer also starts the drawing. Reply: yes / no."
> Ruling (his): yes, a participant may bring a project he started, and Alex reviews it before the workshop. The professional starter he gives is part of the success the workshop promises, so the page never presents the starter as optional or as second to the participant's own code.

Also binding: the nine numbered rulings at `docs/decisions/DECISIONS.md:418-426` and the manager's readings under entries tenth and eleventh (lines 492, 498). The later entry wins.

## Read before drawing
- `local/design/workshop-page-v3/COPY.md`, `gen.py`, `shoot.mjs`, `copy.mjs`.
- `CLAUDE.md`, section "Workshops page (`/workshops`)".
- `~/Projects/second-brain/knowledge/claude-code-workshop-offer.md` (required before any workshop text).
- `src/pages/workshops.astro` and `src/data/workshops.ts` (read only): the live words.

## Design (DRAFT - manager decides)

**Step 0, sync.** The live page moved after `COPY.md` was written (#336: title, meta description; #311: sign-up form words). Bring `gen.py` and the head text in `copy.mjs:head` up to the live wording first, so the drawing does not undo #336. The live title says "קורס קלוד קוד פרונטלי". The sign-up form has its own approved drawing and is not redrawn.

1. **Top and "who it is for"** (`gen.py`: hero block `.lead` and `.filter`, `fits`). Lead with the owner who started and got stuck: it got tangled, not sure it is built right, never went online. The H1 is unchanged, character for character. "לא צריך לדעת לכתוב קוד" stays in the list, not first. "סדנת בוטיק, עד 8" stays. The owner who has not started yet must still see the page is for him (the promise does not narrow).
2. **Bringing his own project** (`fits` or the prep step in `how`, executor places it once plus at most one question under `faqs`). He may bring the project he started; Alex reviews it before the workshop together with the specification, and they decide how it continues on the professional starter. The starter is never presented as optional or second, and "קוד התחלתי" keeps its place in "what you get" and in "כלול במחיר".
3. **Proof that exists today** (inside or right after `about`, no new top-level section). Links to his published guides and public skills, titles copied verbatim from the frontmatter: `src/content/articles/app-got-tangled.md`, `test-an-ai-built-app.md`, `what-makes-a-test-real.md`, `does-my-app-have-holes.md` (three or four, executor picks), and `/install-skill` or the repo `Alexgub84/claude-skills` for the skills. No counts, downloads or ratings.
4. **Slots** for a real screen, a short film and a participant's words: constants in `gen.py`, all `None`, following the existing `VIDEOS` / `video(k)` pattern. Set to `None` they render nothing: no box, heading, gap or "soon". Never write an example quote or an invented screen. The existing invented CRM example keeps its caption and is not proof.
5. **After sign-up and payment** (`card`). Say truthfully: nothing is paid on the page now, and Alex writes on WhatsApp with what comes next (`signupText.success` in `src/data/workshops.ts`: "אכתוב לכם בוואטסאפ עם ההמשך."). Do not state a payment method or a date for paying; none is recorded. Button wording: see Open questions 1; the manager's ruling is written here before dispatch: **[RULING]**.
6. **Timing.** Only recorded facts: the prep meeting is before the workshop and mandatory, one hour; the one-on-one is after the workshop, online, one hour. No day, no "within a week", no community duration. See "Facts missing".

**Not in this drawing (waits for Alex):** the sentence on what a participant leaves with, and any offer of paid help afterwards. No line, no slot, no placeholder, no constant for either.

## Owners' own words (source for the stuck-owner lines)
All in `local/posts/2026-12-23-crm-workshop-question/comments/read-2026-12-24.md`:

| Phrase, verbatim | Who | Line | Supports |
|---|---|---|---|
| "הקושי הגיע ביום שאחרי" | Omer Dahan | 60 | built, then stuck |
| "אצלי החלק הקשה לא היה לבנות את המסך הראשון" | Omer Dahan (also רועי קריסטל) | 60, 68 | started fine, stuck later |
| "אצלי התקיעה לא הייתה בבנייה, היא הייתה בחודש שאחרי" | Biznova | 76 | stuck |
| "עדכון קטן שובר משהו" | Biznova | 76 | it got tangled |
| "הקושי מתחיל כשמכניסים נתונים אמיתיים" | רועי קריסטל | 68 | not ready for real use |
| "לוודא שניתן לסמוך עליו וגם שבונים נכון מהתחלה" | איתי רז (says he is not technical) | 42 | not sure it is built right |
| "זה היה הקושי העיקרי" (connecting lead sources) | Lidor Amar | 115 | stuck on connections |

Limits of this source: the comments are anonymous to the page (no names, no quotation marks, never shown as a participant's words). Not every writer is known to be a business owner. **No comment says a project never went online**; that line comes from Alex's own list in #346, not from owners.

## Writing rules
- Load `alex-voice`, then `hebrew-voice`. Write in Hebrew from the first word, from his words and the phrases above. Run the AI check on every new or changed line.
- Claude Code in Hebrew letters in running text; as little Latin as possible; no em dash. The line `דברו ישירות עם אלכס` stays exactly.
- Dates, hours, "sold out", last places and any places wording are Alex's alone: do not touch them and do not comment on them, in the drawing or in the report.
- Inputs rules unchanged: at least 16px at touch width, `touch-action: manipulation`, no control wider than its container.
- No new look: the page's existing colours, type, tiles and buttons. Phone section order unchanged: top, who it is for, who I am, what you get, how it works, price card, questions, closing.

## Method
Follows `docs/work-orders/332-c-drawing-after-council.md` (line 3: republish the same drawing, never a second; line 13: skills, captures, `COPY.md`), `332-b-workshop-page-drawing.md:30-31` (Claude Design only; capture and judge both widths) and `311-signup-form-drawing.md:19` (stop if not authorised).

1. Before any change copy `shots/first-screen-*.png` and `shots/page-*.png` to `shots/before-346-*.png`.
2. Edit `gen.py`; from `local/design/workshop-page-v3/` run `python3 gen.py`, `node shoot.mjs`, then `python3 gen.py` again (board heights come from `shots/heights.json`), then `node copy.mjs`. Update the order number in the `copy.mjs` header text.
3. Republish `project/` to https://claude.ai/artifact/CB8Yfa8bkRrob1uFmSNnrz. Private; do not share it. If Claude Design is missing or not authorised, or that drawing cannot be updated, STOP and report exactly that (Alex runs `/design-login`). No hand-written substitute.
4. Look at every capture yourself at 390 and 1440 and fix what a person would call broken.
5. Slot check: set the three slots to marked local test values, run gen and shoot, confirm each appears and nothing overflows, then restore `None` and re-run. The test values are never published.

## File map
- `local/design/workshop-page-v3/gen.py` - hero, `fits`, `about`, `how`, `faqs`, `card`, slot constants
- `local/design/workshop-page-v3/copy.mjs` - head text and order number
- `local/design/workshop-page-v3/shoot.mjs` - unchanged unless a selector it reads is renamed
- `local/design/workshop-page-v3/COPY.md` - regenerated by `copy.mjs`
- `local/design/workshop-page-v3/project/Main.dc.html`, `Phone.dc.html`, `canvas.json` - regenerated (boards "Computer" and "Phone")
- `local/design/workshop-page-v3/prev/page.html` - regenerated
- `local/design/workshop-page-v3/shots/` - new captures and `before-346-*`

## Acceptance criteria
Run from `local/design/workshop-page-v3/`.
- `python3 gen.py && node shoot.mjs && python3 gen.py && node copy.mjs` - exits 0; the 390 and 1440 JSON lines show `scrollWidth` equal to 390 and 1440, `outside` 0, `font` true, `face` non-zero.
- Same output at 390: `heroBtnBottom` is at most 664 (sign-up button on the first phone screen, with the promise and his photo; confirm on `shots/first-screen-390.png`).
- `grep -c "אני מלמד אתכם לבנות מערכת וסוכן AI לעסק שלכם" COPY.md` - at least 1.
- `grep -c "—\|אקסקלוסיבית\|עוד לא צולם\|בקרוב\|RULING" prev/page.html` - prints 0.
- `grep -c "קוד התחלתי" COPY.md` - at least 2.
- `git -C /Users/alexguberman/Projects/handinhandai-site status --short src functions public tests db` - prints nothing.
- By eye: the report shows before and after captures at both widths (four pairs: first screen and full page), and lists every new or changed Hebrew line next to the phrase or ruling it comes from.
- Only Alex closes it: he has seen the drawing. Nothing is built from it before that.

## Out of scope
The site's code and data; the sign-up form and its drawing (v2); payment work (#315); the rest of #314 (seats, privacy); homepage and article links (#335, #337); the scroll effect (#333); price, group size, promise, section order, dates and places wording; Sasha.

## Facts missing (nothing is written for them)
- When the prep meeting happens: no day or lead time recorded. `Evening.prep` exists (`src/data/workshops.ts`) but no date carries it in `workshop-dates.generated.ts` (a build snapshot; Sasha's live data was not read).
- By when the specification, or the project he brings, must reach Alex, and how he sends it.
- When the one-on-one hour happens, and until when it can be booked.
- How long the WhatsApp community lasts.
- How payment is made (card, Bit, transfer), when, and whether a place is held before it.
- What Sasha's welcome message promises after sign-up: not read; the executor does not paraphrase it.

## Open questions
1. **Decide before dispatch.** The buttons say "לשלם ולשמור מקום" and the phone bar "לתשלום", while no payment is taken and no seat is held (#314, asked of Alex, unanswered). A truthful "how you pay" line cannot sit next to them. Options: (a) draw registration wording on the card, closing and bar buttons ("לשמור מקום" / "להרשמה"), shown to him as part of the drawing; (b) keep the buttons and add the "nothing is paid now" line under them. Lean: (a), and tell Alex it is a change he approves with the drawing. "לשמור מקום" still implies a held place, so "להרשמה" is the safer wording.
2. The meta description and FAQ "אף פעם לא כתבתי קוד" (first question) still lead with the beginner. Lean: leave the meta description (#336 findability), move that question below the new one about bringing a project.

## Executor limits and report
Stop at 150 turns: save what is done, return what remains. Report at most 1,500 tokens: drawing URL, before and after capture paths, the changed lines with their sources, the slot check result, what was not checked (at least: iOS Safari, the live page, how the artifact renders in Claude Design if not opened there). End with "Not done" and "Risk".


## Rulings (manager, 29 Dec 2026) - these replace every DRAFT, lean, blank and [RULING] mark above
1. Step 0 is IN: bring the drawing up to the live wording first.
2. Buttons: option (b). Every button keeps its wording exactly (issue 314 is Alex's open decision, and seat wording is his alone, ruling of 27 Dec). Add ONE short line under the card's purchase button and under the closing button saying only what is true today: nothing is paid on this page; after the sign-up he writes to you on WhatsApp with what comes next. No word about a held or reserved place, in either direction.
3. The meta description is left as it is. In the questions, a new first question about coming with a project already started (answer per ruling "2026-12-28 (eleventh)"); the "never wrote code" question stays, second.
4. The stuck-owner lines use only the sourced phrases listed in this order. No line says a project "never went online": no owner said it.
5. Missing facts (when the prep meeting and the one-on-one hour happen, when and how the project reaches Alex, how long the community lasts, how payment is made): draw NOTHING for them and list them in the report. Never invent a value, never a placeholder a visitor would see.
6. The three proof slots (real screen, film, a participant's words) are drawn once on a separate board named "when set", not inside the page frames, so the page frames show exactly what a visitor would see today.
7. Hebrew: load alex-voice and hebrew-voice before writing a word; start from his own words in DECISIONS.md and the offer reference; run the AI check on every new line. Put every new or changed Hebrew line in COPY.md marked with the date.
8. Republish to the same drawing only. Open nothing in a browser. Touch nothing under src/, functions/, public/ or tests/. Commit nothing (local/ is not tracked).
9. Report, at most 1,500 tokens: what was drawn per board, the count of new Hebrew lines and where they are (COPY.md), the paths of before and after screenshots at 390 and 1440, the missing facts, what was not checked, SKIPPED and RISK. Stop at 150 turns.
