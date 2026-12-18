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

## 2026-12-18: update the site page and its skill with the latest findings

Alex, verbatim: "Please update the page on my site (handinhandai-site) that
describes the open-source model experiment, and the skill that goes with it,
with the latest findings, including images. The purpose of the page is to
share an up-to-date status of what I tested, how I did it, and what I found.
Review what information is relevant to show and how best to show it, and
include the performance results (for example from the GPU test run: speed in
Hebrew, concurrent users, cost per hour, accuracy against the cloud model)
and the image generation tests. Show me the updated page before anything is
published or pushed live."

Reading: the article hebrew-model-on-rented-gpu on handinhandai.com and its
companion public skill are brought up to date from this repo's reports
(every run through image run 3; test 4 added when it finishes), with result
images; the page is shown to him on a preview before any merge or publish.
Tracked in handinhandai-site issue #278.

Then, minutes later, verbatim: "Change to my last request: I don't need to
see the page first. We have a skill for updating this page, so use that
skill to update it with the latest findings and images, review it once for
spelling and structure, and then launch it."

Reading: no preview to Alex before this update ships; the skill drafts the
page, the hebrew-voice/writing-voice review pass runs once, then it is
merged and live. Tracked in handinhandai-site issue #278.
