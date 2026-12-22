# Decisions record

Alex's instructions, in his words, with the date. Written the same turn they are given.

## 2026-12-10, Facebook group posts for the Meta verification skill
- Ask in a post: "you may write that in private or comment here and I send you a message in private... Let's do it the way Facebook creates traffic." Comment-or-DM ask, no link in the post.
- Post shape: "more conversational... I see a lot of people encountering that they submit some document and wait for months... I encourage other people to give their knowledge here so we can share with each other."
- "don't write for free, all skills are for free." The word חינמי never goes on a skill post or picture.
- Picture: "you put something in grey above my head, so move it to another place." No text over his head on a card.
- "in the post you need to add that it's a skill that can take control over their extension and do it for you. It's very important."
- "next group", said right after being told the one-group-a-day pacing rule: he overrides the pacing for this campaign, knowing the trade.
- Hebrew copy is reviewed with the Hebrew voice skill before he sees it: "We have a skill for writing in Hebrew because you have mistakes in the Hebrew."

## 2026-12-15: a page for Sasha, the agent, on the site
Alex, 15 Dec 2026: "we need to have a page for my agent, and to publish it like I create AI agents and to publish my agent and she can also, then she's answering... I want the people talking to me. It's much better, but I wanted. She will be available."
Reading: talking to Alex stays the first offer on every WhatsApp button; Sasha is a second, visible route and the live proof that he builds agents. Shape of the page and where it is linked from: waiting on his answer (proposal in the session of 15 Dec). Existing issue #81 covers the same idea.
Alex, 15 Dec 2026: "Sasha runs on official API; you can check this." Checked on the production service: CHANNEL_PROVIDER is meta (official Meta Cloud API). The Green API note above is withdrawn.
Alex, 15 Dec 2026, decision: "Yes" to card and page. "You need to highlight that she has a meta connection, an official connection. The UI I think it's not polished enough. I need your suggestion on how to improve her and to use her better for my purposes. Maybe we should create some article about how to build an AI agent and to write about parts relevant to coding but not a code example, like concepts, and create another guide. To see what people are looking for on Google so it will catch those search words, maybe you need to launch another agent to check updated logs on the site to see what we can learn from."
Rulings: the Sasha page carries the official Meta connection as a visible fact; the guide on building an AI agent is concepts, no code examples; its keyword brief is read off Google in Hebrew (standing rule) after the site usage review says what readers look for.
Alex, 15 Dec 2026, on the Sasha specimen: "Yes, review the wording. Should be written in Hebrew and you can add it there." Read as: build it; the Meta connection becomes a badge next to the headline, in Hebrew; every line of copy gets a Hebrew wording pass before it ships.
Alex, 15 Dec 2026, after PR 272: "expand it to me or show me locally the page and I think that we should place in some relevant places the button like check out my personal assistant and then link to WhatsApp of Sasha." Read as: a real button (not only the small line) in a few relevant places, Hebrew label in the spirit of "check out my personal assistant", linking straight to Sasha's WhatsApp. Places and label: proposal made the same day, his answer pending.
Alex, 15 Dec 2026, on the line "או דברו עם סשה": "or talk to Sasha, it's broken. It's fine to say like, talk to me, but it should be like somewhere talk to or check out my personal assistant." Ruling: the second line under every talk-to-Alex button is replaced by a secondary button that reads, in Hebrew, talk to / check out my personal assistant (voice pass picks between דברו עם העוזרת האישית שלי and הכירו את העוזרת האישית שלי), linking straight to Sasha on WhatsApp, in the same four places (first screen, contact card, contact form, floating button tooltip). דברו ישירות עם אלכס stays as it is. The /sasha page stays reachable from the example card.
Alex, 15 Dec 2026, on the built homepage: "what about the structure of the sasha as example? it's mostly empty." Ruling: the Sasha example card gets a picture like the other three cards, a short WhatsApp conversation with her, built in HTML (never an image model), shown to him as a specimen first, then into the card on the same branch before the merge.
Alex, 15 Dec 2026, on the Sasha example: "what's special in this project is not only that what it does, it's also that it does a dashboard and collects leads for me, and I can transfer leads there. We need to show something. If we show some like print screen, we should show the print screen from the UI as well." Ruling: the Sasha example shows the dashboard too, as a real screenshot of the UI (local run with made-up leads, never real client data), on the /sasha page and in the card's picture; the copy says she collects leads into a dashboard where Alex can hand leads over. Specimen first, then into the branch before the merge.
Alex, 15 Dec 2026, on the card picture: "No, no, no, no good. It's not an iPhone. It should have another screen, like from a web app dashboard." Ruling: the Sasha card's picture is the web dashboard screen (a desktop browser view of the leads dashboard, made-up leads), not a phone. The phone chat picture leaves the card; it may stay on the /sasha page beside the dashboard screen.
Alex, 15 Dec 2026, after the dashboard-screen version: "OK. Open up issue to continue working on it because you did a bad job. So open up issue." Issue opened the same turn on the site repo with his words of the day and the known weak points. Whether PR 272 merges now or waits for that issue: asked.
Alex, 15 Dec 2026, on the /sasha page: "the update at the direct page is bad as well. There is at the bottom, talk to Sasha on WhatsApp, and then at the bottom, talk with Alex. Nobody understands what is it. So it's, and the words that you wrote, you didn't use Hebrew skills, so it's bad." Rulings: (1) the bottom of /sasha becomes two explained blocks, not two bare buttons: one that invites the visitor to try Sasha himself and says what will happen, with her button; one that invites a visitor who wants such an assistant for his business to talk to Alex directly, with his button. (2) Every Hebrew string of the Sasha work (card, page, badge, buttons, greeting) is rewritten under alex-voice, hebrew-voice and writing-voice, and checked by a second reader against the hebrew-voice kill-list before Alex sees it. PR 272 does not merge with the current copy.
Alex, 15 Dec 2026, on the rewritten page: "it's nice, but the leads UI is terrible, so you just show it. You should show two mobiles: one with the conversation on WhatsApp and one showing the conversations on the mobile app." Rulings: the desktop dashboard screenshot leaves the card and the page; the picture becomes two phones side by side, the WhatsApp chat (already built in HTML) and the conversations screen of the mobile app. Open: which app that is; the leads app phone view is the same UI with English labels and Promote to patient buttons, so it cannot be it as is. Asked.
Alex, 15 Dec 2026, on the second phone: "Do your best. We have here some folder with React app for simulating WhatsApp phone. Second, run it locally or take images, find solution." Ruling: the second phone is produced from the WhatsApp phone simulator app that exists in the project, run locally or photographed; the session chooses the screen it shows and says what it is.
Alex, 16 Dec 2026, on the two-phone card: "no. save issue with this and we'll do it later better." Ruling: PR 272 does not merge; the branch and the worktree stay; the state and his verdicts are saved on issue 273 for a later, better round. Nothing on the Sasha example goes live until he says so.

## 2026-12-17: performance is checked on Google's own PageSpeed page in Brave, no API key

Alex, 2026-12-17, after a performance audit reported "lab numbers only, Google
field data needs an API key": "you have skill how to ch3ck this no need key".
Ruling: a performance read of the site runs pagespeed.web.dev in his Brave
through the Claude extension (`browse` skill, section 1), which needs no key
and returns Google's own Lighthouse run plus the real-user (CrUX) panel when
Google has enough traffic for it. Never report "needs an API key" for this.
Read on 2026-12-17: homepage mobile 92, desktop 100; CrUX panel says
insufficient real-user data for this site at its traffic.

## 2026-12-17: an article on the rented-GPU Hebrew model, with the skill that lets Claude Code repeat it

Alex, 17 Dec 2026, handing over the English account of the onprem-ai work
(DictaLM 3.0 24B FP8 on a rented L40, vLLM, Tailscale, the smoke test, the
Hebrew quality suite, hibernate, about $3.11 spent): "I need you to use this
data and the skills we have to create an article that explains what we did,
including the skills that can direct Claude Code for others to do this, just
like we did for other articles."
Reading: a new Hebrew guide in /articles in the same shape as the other
skill-carrying guides (keyword brief read off Google in Hebrew first, the
article, a public version of the `onprem-model-setup` skill released in the
public skills repo, the hand-off card, the stats entry). His instruction is
the approval for the one issue that tracks it.
Alex, 17 Dec 2026, on the purpose of the guide: "one of the goals of the article is to explain to people how I did it. It's not to advertise this. So this one, it's not so people will look for me to ask me to set it up for them. It's just to describe what I did for people who are interested to learn how to set it up." Ruling: the page is a first-person account that teaches; no pitch, no "we build this for businesses" closing (the last paragraph of his source text is dropped), the only invitation is the template's quiet standing line. The brief's search angle stays; the page's job is comprehension, not leads.
Alex, 17 Dec 2026, on the Hebrew guide draft: "review this with other agent for hebrew and structure." Ruling: before the article PR is shown to him, an independent reviewer that has not seen the writing session reads the Hebrew against the hebrew-voice and writing-voice kill-lists and the structure against the hebrew-article template and the article-with-skill rules (teaching, no pitch, parts, hinge, diagram, related guides). Findings go back to the writer; Alex sees the page after that pass.
Alex, 17 Dec 2026, on the contact buttons on the teaching guide: "publish". Ruling: the rented-GPU guide ships on the standard guide page with the site's contact buttons, like the other guides; a quieter teaching layout stays a separate Claude Design job for a later day, not opened without his word.
Alex, 17 Dec 2026, with the link https://www.facebook.com/share/p/1ABEej5jmK/ : "Review this post, check comments for people who ask how I did it, write some you can read here, and publish it with the link." Reading: his Facebook post about the rented-GPU model; find the commenters who asked how he did it; draft replies in his voice that he can read in the terminal; post them as comments with the guide's link https://handinhandai.com/articles/hebrew-model-on-rented-gpu/.
Alex, 17 Dec 2026, after three Hebrew reply drafts were pasted inside an English terminal message: "update rules: i can't read hebrew and english combination in one sentcance, you need to create it on page and do it rtl." Ruling, binding everywhere: any Hebrew text he is asked to read or approve (a reply draft, a post, copy, a message) goes on a local HTML page, right-to-left, in its own block, never inline inside an English sentence or message; the terminal message says what the page holds and ends with its link.
Alex, 17 Dec 2026: "peope who asked how we need to publish an article". Reading: the replies go only to the commenters who asked how he did it, and each reply carries the guide's link.
Alex, 17 Dec 2026, on the three Hebrew replies page: "good replay". Ruling: post the three replies as written (with any edit he saved on the page).
Alex, 17 Dec 2026, after the three replies went up: "We need to continue to answer the post as we comment to answer different comments." Reading: the post stays open as a campaign; new comments are re-read on a schedule (the fb-post-replies 30-minute re-check, through the extension in Brave), new askers get a reply with the guide's link, and the other kinds of comments get drafts he reads on the RTL page before anything goes out.
Alex, 17 Dec 2026, after a half-hourly re-read was scheduled: "No, I didn't ask you to set up a reread every half hour. I asked you to report a node cron job. I asked you to comment now for relevant questions about how I did this." Ruling: the schedule is cancelled; no recurring re-read without his word. The job is one pass, now: read the comments, answer the ones asking how he did it, with the guide's link. The earlier reading of "continue to answer the post" as a standing campaign is withdrawn.

## 2026-12-18: the rented-GPU guide becomes a living page of the local-model tests, with a skill that fixes its structure

Alex, 18 Dec 2026, said in the onprem-ai session and passed to this one on
his word ("you need to pass to another process that working on my site, and
not to waste your job, just to pass information"): "we have a skill how to
write an article. Maybe we need to update to create another specific skill
for writing article about local model tests with updates maybe, and update
the skill. But we need to do this all the structure this way that it will be
easy to read, and not only easy but informational for people. So then I do
this, I publish it, and people can read like updates, new tests, maybe like
it should be some description, skill, and then kind of specific sections
that broke down sessions for each attempt. There is a UX solution here that
we need to do, so people can follow up, and it will be the same page, and
it's easy to follow up on the tests."
Reading: /articles/hebrew-model-on-rented-gpu stays one page and becomes the
running record of the local-model tests: a description of the experiment,
the companion skill, then one self-contained section per test session in
date order (what was tested, how, what came out, cost and time), with a way
for a returning reader to find what is new on the same page. A specific
skill fixes that structure so each new run is added the same way. His two
criteria: easy to read, informative. His instruction is the approval for the
one issue that tracks it.
Ruling (manager): a new skill, `model-test-log-article`, carries the
structure and the per-run section template; `hebrew-article` and
`article-with-skill` get one pointer line each to it. Round 1 builds the
structure with the article template's existing elements only (sections,
parts, lastVerified, lists); any new visual element (a "latest" badge, a
summary card) is a Claude Design specimen first, not CSS by hand. Rulings
from 17 Dec still bind: no internal file paths or test ids on the page, no
portrait edits, link-preview check on the live URL after deploy; the page
description is cut to under 155 characters in the same work. Future runs
arrive from the onprem-ai session as one filled section template per run.
Amendment, same day, after the onprem-ai session corrected the facts: the
headline total on the page is the billing-console figure (about $8: $7.95
console plus about $0.33 of separately-billed cloud judge calls on the
first run), not a sum of per-attempt estimates; each of the nine machine
attempts keeps its own active-minutes estimate; the ivrit.ai Whisper
comparison (16 Dec, Mac, $0, no GPU) gets its own dated section rather than
a mention inside another run's section — ten sections in all, in date
order. The $6.70 figure the page carried before this PR was wrong.

## 2026-12-18, fix /stats and review the GPU guide

Alex: "Yes, fix this and review what people read on the GPU guide page and if they click skill download because maybe we need to improve this page."

Issue #282: the /stats dashboard returned 500 because the per-guide funnel built one UNION ALL term per guide and D1 rejects a compound SELECT past 5 terms (10 guides). Ruled: three grouped `path IN (...)` queries, one per metric; a guide with no events shows 0 from the JS default in `guideCount`. The GPU guide review is a separate order.

## 2026-12-18

Four more test sessions (office mailbox, questions about one company's
documents, email run 1, email run 2) are appended to the rented-GPU guide
(issue #285).

Alex, 18 Dec 2026, in the onprem-ai session, verbatim: "Tramsfer all data to
hand in hand ai site process". In this session, pointing at the issue:
"285 issue".

Alex, 18 Dec 2026, asked whether to run a blind test on the GPU guide or
rewrite it now: "One" (the blind test first; the winner rewrites the whole
guide; issue #284).

## 2026-12-21, sign-up page for the Claude Code workshops (issue #288)

Alex, 21 Dec 2026, verbatim:

"Build the sign-up page for my Claude Code workshops on the Hand In Hand AI site.

Decided on Dec 21:
- Hebrew, face to face, about 3 hours, hands-on Claude Code for non-coders and vibe coders, Ramat Gan / Tel Aviv area. Sold before the script is written.
- One page that offers several workshops so people can choose: dates set in advance, evening and morning editions, a beginners track and an advanced track. For now advanced shows only as a labelled option, not open for sign-up.
- A WhatsApp group for participants, for help after the workshop, mentioned on the page.
- Each workshop has a sign-up with payment.

Not decided yet. Keep these as easy-to-change settings and do not invent them: exact dates (the plan's pick is Jan 6 and 7, no room is booked), venue, price (the plan's pick is 590 shekels a seat, may go higher), seats per workshop (the plan says 8 to 12 is realistic), payment provider.

Reference material, open in the browser signed in to claude.ai:
- Launch plan with a Hebrew page text draft, payment options, rooms and numbers: https://claude.ai/artifact/8XQgoC8cp2gT71kUo6ctKw
- Ten Claude Code workshops: outline of each, common practices, video links: https://claude.ai/artifact/Vq8FkvRbFF21N3jBrvdBe2
- Still being written elsewhere: a recommendation with 10 reference landing pages, the page structure to use, the 3-hour syllabus and the WhatsApp group plan. I will pass it when it is ready. Until then build the page structure with the plan's draft text and mark the syllabus section as a placeholder.

Work: build it on a branch with a local preview, Hebrew right to left, phone first. Stop before deploying live, connecting real payment or spending money, and show me the preview. If a link will not open, say which one."

Rulings (manager, same day):
- The page lives at `/workshops`, built only from the existing design system; a needed element with no existing equivalent is a Claude Design specimen first, not CSS by hand.
- Dates, times, venue, price, early price, seats and the payment link per workshop live in one settings file. A setting left empty hides its line on the page; nothing is shown that Alex has not set. The plan's picks (6 and 7 Jan 2027, 590 shekels) are entered as provisional values; which date is the evening and which the morning is the manager's placement, not Alex's.
- No payment provider is connected. A workshop with no payment link opens a seat request to Alex on WhatsApp (the site's existing form pattern); a workshop with a payment link opens that link. The line about card and Bit payment shows only when a payment link is set. Provider research and test-mode integration stay in #287.
- The advanced track is a labelled card with no sign-up.
- The syllabus section is a visibly marked placeholder and must not go live as one.
- Not live until Alex has seen the preview. No link to the page from any other page in this issue.

## 2026-12-21, later: the workshop recommendation is validated before the page changes (issue #288)

Alex, 21 Dec 2026, verbatim: "The workshop recommendation is ready: https://claude.ai/artifact/SrjadbiGzHN1qzc2a2ErFG. It holds 10 reference landing pages, a 12-part page order, a 3-hour syllabus, a seats recommendation and a WhatsApp group plan. First, validate or invalidate it. Read it critically and check its main claims against your own sources, not only against the Doc: one build for the whole evening (a personal assistant in a folder, one skill, a page); keeping the WhatsApp and Meta connection off the beginners' page, as a demo and the advanced workshop; a cap of 8 to 12 seats with one teacher, helpers needed for 20 to 30; one graduates' WhatsApp group with answers for 30 days; the 12-part page order taken from the reference pages. For each one say: holds, does not hold, or cannot tell, with the evidence. Separate what is proven from what is assumed, say "I don't know" where that is the truth, and do not rest a claim on one example. Push back where you disagree, with reasons. Then tell me the verdict in a short list before you change the page. Do not rebuild the page from the recommendation until I say which parts to use. The earlier limits still hold: no deploying live, no real payment, no spending."

Ruling (manager): the page on the branch stays on the launch plan's draft text; nothing from the recommendation enters it until Alex names the parts. The checks use free reads of public pages only.

## 2026-12-22: the workshop page is rebuilt from the new design (issue #288)

Alex, 22 Dec 2026, verbatim, on the first version: "I didn't like this ... take example from different landing pages and take inspiration and build like this because it's very lame what you build here." Then, on the new design: "We need to summarize all your findings. I need to clear the context and then to summarize it again and to build the page." and "build the workshop page."

Rulings (manager):
- The design at https://claude.ai/artifact/Gu7GzZ7JcorZJS6N4DYHa4 is ported as drawn. It follows his morning call of 22 Dec: one in-person evening, business owners, each builds a CRM. This replaces the several-workshops chooser, the WhatsApp-assistant promise, 590 shekels and the January dates of 21 Dec.
- Date and hours, place, seats, price and cancellation terms are undecided and show as marked placeholders until set in `src/data/workshops.ts`.
- Not live, not linked, noindex, until Alex says so.

Alex, 22 Dec 2026, verbatim, after the page was built: "Here is all the data gathered so far on the Claude Code workshop. Read it as background for the workshop work." He names as newer than the older Docs where they differ: one in-person evening, business owners, each builds a CRM and leaves with it (GitHub account, deploy, end-to-end tests, ready skills), home preparation, online setup session "recommended but not mandatory", a 1-hour review included in the price, price idea around 900 shekels. Still not settled: date, venue, seat count, final price, payment provider, cancellation terms.
Reading (manager): background, not an order to change the page. The page matches these points; the older several-workshops page of 21 Dec is superseded by the one evening.

## 2026-12-22, later: the built page is not approved, layout first (issue #288)

Alex, verbatim: "Okay, first I need to make sure that we have Facebook response skill, and I'm not sure that you're using my way of writing. So in Hebrew. You should use this. We should write a online setup session that we do online setup session. We don't need to mention this. We need to update this page because I don't understand what you say there about WhatsApp. I think we can do, get out with work in CRM. And, but. I first need to build a page in the UI terms or UX terms that's similar to what other people do. But let's save all what you did and save this, close the session and begin a new one."

Reading (manager): the page and the sharing picture are not approved. First job of the next session: a layout close to what other course pages do, drawn in Claude Design and shown to him before building. Page Hebrew in his voice (`alex-voice`). Say plainly there is an online setup session. Promise: leave with a working CRM. Remove or rewrite the WhatsApp wording. "We don't need to mention this" is ambiguous (the free-videos question, or the tool names); neither goes on the page.

Alex, same day, later, verbatim: "Yes, it's good to answer about why not free video. So we may say things that you found as a reference and to say what I like to say, that means that you have me. I guide you and I do follow-up session with you later, and then I have a WhatsApp group that I can answer you, and I need you to take example from worldwide workshops, not only Israeli workshops for the site. I need to find the best one. Add this as issue so I can begin new session."

Reading (manager): the free-videos question goes ON the page, answered with him: he guides, a follow-up session, a WhatsApp group where he answers. References are worldwide; one best page is chosen as the model. This settles the earlier ambiguous "We don't need to mention this" for the free-videos question; tool names stay off. Tracked in issue 291.
