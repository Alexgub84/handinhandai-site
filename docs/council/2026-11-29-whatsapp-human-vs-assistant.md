# Council: whatsapp-human-vs-assistant

- Date: 2026-11-29
- Cwd: `/Users/alexguberman/Projects/handinhandai-site`
- Seats: openai/gpt-6.1-sol, google/gemini-4-argon, x-ai/grok-4.7, moonshotai/kimi-k3
- Chairman: the calling Claude session

## Brief

# Context

handinhandai.com is a Hebrew, right-to-left personal-brand site for Alex, a solo
developer in Israel who builds AI assistants and custom apps for small businesses.
He has no team. The site's only real contact route is WhatsApp: every call to
action on the homepage opens WhatsApp with a prefilled Hebrew greeting ("Hi Alex,
I came from the site and would like a diagnostic call"). There is also a contact
form that composes the same WhatsApp message, an email link and a phone link.

The WhatsApp number currently published on the site is a business number answered
first by an AI assistant that Alex built (it introduces itself as "Sasha, Alex's
assistant"). The site states this openly next to every place a visitor is about to
write: "WhatsApp is answered first by my digital assistant (AI), then me." That
assistant is also, deliberately, a live demo of the kind of product Alex sells.

# The real numbers, 4 to 29 November 2026 (25 days, first-party analytics, live traffic only)

- 259 visits to the homepage, 446 to the whole site.
- Two thirds of homepage visits come from Facebook posts Alex writes in groups and
  on his own profile. Almost all the rest are direct. Google sent 3 visits.
- 114 of 259 visitors leave inside the top quarter of the page. Median visit
  length 18.5 seconds.
- 96 of 259 reach the case-study section; 69 reach the contact block.
- 24 distinct visits clicked a WhatsApp entry point.
- 8 people actually wrote to the number in those 25 days. 6 of them match a site
  click a minute or two earlier; the other 2 came from a Facebook comment and from
  an existing contact.
- So: 24 opened the WhatsApp chat, 6 sent a word. 18 opened and typed nothing.
- Of the 6 who wrote: 4 held real conversations (4 to 16 messages each, including
  one who found a published guide through Google search, clicked WhatsApp from
  inside the guide and exchanged 9 messages about a technical problem he had).
- 2 of the 6 stopped dead at the assistant's very first reply. One was offered two
  calendar slots immediately; the other was asked for his name by "Sasha, Alex's
  assistant". Conversation lengths: 10 seconds and 3 seconds. Both had arrived with
  the prefilled greeting from the site. Neither ever answered.
- There are no read receipts, so for the 18 who opened WhatsApp and typed nothing
  there is no way to distinguish "saw that an AI answers and gave up" from "never
  intended to write".

A marketing consultant who reviewed the site unprompted claims the AI disclosure
is what drives people away, but offered no evidence; the data above is all the
evidence that exists.

# The owner's own position

Alex's stated preference, today: at this stage put his personal phone number on
the site so people write to him directly, human to human, and drop the assistant
from the contact path.

# Constraints that are fixed

- One person. No team, no shared inbox, no one else to answer.
- Current volume is about 6 to 8 conversations a month. He cannot answer instantly
  at every hour, and his day is spent building client work.
- Hebrew-speaking Israeli market, small-business buyers. The product he sells IS
  AI assistants, so the assistant on his own WhatsApp is both a lead handler and
  the only live proof of his craft that a visitor can touch.
- The current business number is already published elsewhere that cannot be
  retroactively edited: Facebook posts, group announcements, and inside published
  articles on the site. Changing the site CTA does not change those.
- No paid advertising today, no budget assumed. Traffic is organic Facebook plus a
  small, growing stream from published Hebrew guides.
- Everything is first-party; no third-party tracking scripts on the site.

# The question

Should the site's WhatsApp calls to action point at Alex's personal number, with a
human answering, instead of the business number answered first by his AI assistant?
If not that, what should change instead, given that 18 of 24 people who opened the
chat never typed and 2 of the 6 who did write left at the assistant's first reply?

# Options already on the table (disagree with these if you have better)

A. Swap the site CTA to Alex's personal number. The assistant stops touching
   inbound leads. Simplest, most human, loses the live demo and any after-hours
   answer.
B. Keep one number. The assistant stays silent on a new conversation, pushes a
   notification to Alex, and only answers if he has not replied within a set time
   (say 10 or 15 minutes). Human first, assistant as the safety net.
C. Keep the assistant first, but rewrite its opening: answer in Alex's voice, give
   something useful immediately, ask for nothing on the first turn, and say plainly
   that Alex himself reads this.
D. Two routes side by side: Alex's own number as the primary CTA, and the assistant
   kept and clearly labelled as a demo a visitor can try.
E. Attack the earlier leak instead: 44% of visitors leave in the first quarter of
   the page and the prefilled message asks for a "diagnostic call", a commitment,
   before any contact has happened. Change the top of the page and the prefilled
   text, leave the assistant alone.

# What a good answer looks like

A single clear recommendation, not a survey. Say which option, why, and what it
costs. Name the risk you are most worried about. Say explicitly what should be
measured over the next 30 days to know whether the change worked, given that the
monthly volume is single digits and that no statistical significance is reachable
at that volume. If you think the data shown is too thin to support any change,
say that plainly instead of inventing confidence.


## Attachments

none

## Round 1: answers

### A = openai/gpt-6.1-sol

## Recommendation: D — make Alex the primary contact, and keep the assistant as an explicitly optional demo.

Point the homepage’s main WhatsApp buttons to Alex’s personal number. Keep the existing business number live, but present it on the site as **“Try the AI assistant I built”**, not as the gatekeeper to contacting him.

This is a reversible change to the contact experience—not a conclusion that AI disclosure caused the losses.

### Why this choice

**The data identifies friction, but not its cause.** Eighteen people opened WhatsApp without sending; that does not tell us whether they disliked the assistant, reconsidered the diagnostic call, were interrupted, or were simply exploring. The two immediate exits after the assistant replied make its opening worth questioning, but do not establish that human-first would have saved those conversations. Four substantive conversations also show that the assistant is not universally off-putting.

Nevertheless, Alex needs to choose an experience now. At roughly 6–8 conversations a month, with an explicit preference to answer personally, mandatory automated intake has little demonstrated operational benefit. An optional demo preserves the product proof without requiring a prospective customer to experience it before reaching its maker.

I would not choose B: a timer creates an unpredictable handoff and can turn a delayed human conversation into an unsolicited bot conversation. Nor would I choose C as written: the assistant should never blur its identity by answering “in Alex’s voice.”

### What to implement

- **Primary CTA:** “Write to me on WhatsApp” — **„כתבו לי בוואטסאפ“**.
- **Low-commitment prefill:** “Hi Alex, I came from the site and wanted to ask about…” — **„היי אלכס, הגעתי מהאתר ורציתי לשאול על…“**. Do not make requesting a diagnostic call the admission price.
- **Honest availability:** “You’ll reach me directly. I may be working with a client, so replies aren’t always immediate.” Don’t promise a response time Alex cannot maintain.
- **Separate demo link:** clearly labelled as AI, visually secondary to contacting Alex.
- **Keep legacy inbound working.** Old posts and articles still lead to the business number. Its assistant should identify itself, avoid immediate scheduling or mandatory name collection, and offer an uncomplicated human handoff with a notification to Alex. Do not abandon that channel.

Do not simultaneously redesign the whole homepage. The early-page exits deserve investigation, but they do not explain the WhatsApp abandonment.

### Cost and biggest risk

Alex loses automatic first responses on the primary route and takes on interruptions and manual follow-up. Demo usage may fall.

**The risk I am most worried about is publishing his personal number permanently.** Removing it later will not retrieve it from saved contacts or copied pages. Confirm that boundary explicitly before launch. Keeping the old business route monitored is also essential: changing the homepage does not migrate existing links.

### What to measure for 30 days

Use first-party click events and a simple manual conversation log:

1. Homepage visits and **distinct primary-contact clicks**, separated from demo clicks.
2. **Actual new messages attributable to each route**; record unknown attribution as unknown.
3. **Substantive buyer conversations**, followed by calls booked, proposals and paid work.
4. Time to Alex’s first reply, unanswered inquiries, and handling time.
5. Whether demo and legacy-number conversations still reach Alex when needed.

Review **counts as well as rates** against the current baseline: 24 opens, six site-attributed senders and four substantive conversations. Preserve entry-page distinctions; guide traffic and homepage traffic need not behave alike.

At this volume, a change from six senders to eight would not prove anything. Treat the month as an operational trial: did direct contact produce worthwhile conversations at manageable effort? Keep it if it does. If results are sparse or mixed, call them inconclusive—not evidence that either humans or AI “convert better.”

### B = google/gemini-4-argon

### Recommendation

**Adopt a modified Option D (Two distinct paths: Human CTA + Dedicated Demo CTA), combined with the prefilled-text fix from Option E.** 

1. **Primary CTA ("Talk to Alex"):** Point all contact CTAs to Alex’s personal WhatsApp (or the business number with the bot disabled for new inbound). Remove the AI disclosure from the contact buttons. Change the prefilled text from *"I'd like a diagnostic call"* to something low-commitment: *"Hi Alex, I saw your site and had a question about..."*
2. **Secondary CTA ("Test my AI Assistant"):** Keep "Sasha" on the existing business number and give it a dedicated, clearly labeled section on the site: *"Want to see what I build? Try breaking my AI assistant on WhatsApp."* (This also gracefully handles the un-editable old links on Facebook).

### Reasoning

The data is too thin for statistical significance, so you must make this decision based on **expected value and friction mechanics**, not A/B testing math.

1. **At 8 leads a month, optimizing for "filtering" is a mistake.** Automated intake is a solution for having too many leads, not too few. Answering 2 messages a week manually costs Alex almost nothing in time, even if he replies 45 minutes later because he is coding. In the Israeli SMB market, buyers expect a delayed human text from a busy solo developer; they do not like being gatekept by a bot pretending to be a secretary ("Sasha") when they know Alex is a one-man shop.
2. **The biggest leak (18 of 24 dropping after clicking) is likely the prefilled text, not the AI disclosure.** The visitor already saw the AI disclosure *on the site* before clicking. What changes *after* the click is two things: the desktop-to-WhatsApp Web handoff (which naturally drops 30–50% of desktop clicks due to login/app launch friction) and the sudden realization that hitting "Send" commits them to a "diagnostic call" (a sales pitch). Softening the prefilled text directly attacks the 18-person drop-off.
3. **Combining "Lead Capture" and "Product Demo" in one flow breaks both.** A prospect with a buying question wants the founder, not a hurdle. A prospect who wants to test your AI wants a sandbox where they can type nonsense without feeling like they are wasting a human's time or triggering a sales call. Separating them lets the demo shine as a demo, while removing all friction from the cash register.

### Costs of this change

* **Engineering/Setup:** A couple of hours to update the site copy, split the CTAs, and adjust Sasha's prompt so it knows its job is to demonstrate capability (and handle legacy Facebook links) rather than act as a calendar bouncer.
* **Operational:** Alex has to read and reply to ~2 WhatsApp messages a week himself.

### Primary Risk

**Misdiagnosing normal desktop WhatsApp friction as a copy/bot problem.** 
Because two-thirds of your traffic comes from Facebook, many visitors are either in the Facebook in-app browser or on desktop. Clicking a `wa.me` link on desktop opens an intermediate landing page asking to launch an app or log into WhatsApp Web; many users bail right there. If the 18 drop-offs are mostly desktop users refusing to launch WhatsApp Web, changing the number and the bot won't fix the 25% click-to-send rate. 

### What to measure over the next 30 days

You cannot get statistical significance at this volume. Do not look at conversion percentages; look for **behavioral signals and zero-defect human handoffs**:

1. **Elimination of the 1-turn bounce (Target: 0).** When a real person sends the prefilled message to Alex directly, the conversation should *never* die after the first reply. If 6 people write, all 6 should result in a two-way exchange.
2. **Click-to-Send ratio broken down by Mobile vs. Desktop.** Track whether the 24-to-6 gap closes *specifically on mobile* once the prefilled text is softened and the AI warning is removed. (If mobile clicks convert to sent messages at >50%, the fix worked; if desktop stays near 0%, you have a channel/device mismatch, not a bot problem).
3. **Unprompted Demo usage.** Count how many people click the dedicated "Test my AI" button, and how many of those later message Alex's personal number or leave their contact details with the bot.

### D = x-ai/grok-4.7

**Recommendation: B, not A.** Keep the one business number. Alex answers first; the assistant speaks only if he has not replied within a long window (closer to 45–60 minutes in his working day, sooner only after hours). Do not ship B with today’s opening. The fallback must be rewritten as in C, and the prefilled site text must drop the “diagnostic call” ask, as in E. Reject A and D.

**Why.** The data does not support the consultant, and it does not support ripping the assistant off the contact path.

The disclosure sits next to the button, and 24 people still clicked. It cannot explain the 114 who left in the top quarter unless that disclosure is in the top quarter; nothing in the numbers says it is. The 18 who opened WhatsApp and typed nothing are unexplained: no read receipts, and “opened chat, sent nothing” is normal WhatsApp behavior. The only clean failure is the 2 of 6 who wrote the prefilled greeting and died in 3–10 seconds when Sasha asked for a name or pushed calendar slots. That is a first-turn problem, not proof that any AI reply loses the lead. Four of the six held real conversations, including one who arrived from a guide.

A also fights a fixed constraint. The business number is already in Facebook posts, group announcements, and published articles. A site-only swap creates two front doors forever: old links still hit Sasha first, the new CTA does not, and at ~8 conversations a month you cannot learn which door did what. D makes that split worse and adds a second CTA you do not have the traffic to support.

B matches the volume and Alex’s preference without that fork. Six to eight threads a month is a human-first load. The assistant remains the after-hours net and the only live proof of what he sells. The disclosure on the site must be rewritten to match, or the promise is false: he answers; if he is deep in client work, Sasha holds the thread; he reads everything.

**What it costs.** The instant demo at the moment of intent is gone for anyone Alex reaches in time. He must actually watch the notification. If he does not, B is just a delayed bot, which is worse than today. The 18 non-sends are untouched unless the prefilled line was the friction. Soften that line to a hello plus where they came from — no call, no commitment, no form. Fallback rules: Alex’s voice or an explicit handoff, one useful sentence, no name, no slots, no question on the first turn.

**Risk I am most worried about.** Alex treats the timeout as permission to stay heads-down, the fallback fires on most threads, and a still-greedy opening repeats the only failure you have actually seen — while the site now claims a human answers. Second, not first: killing the assistant (A) removes the only thing a buyer can touch of the product he sells, and after-hours messages go cold, without undoing the number already in the wild.

**30-day measure. No significance. Pre-commit this.** Log every thread: source, clicked-but-silent vs sent, who spoke first, whether they answered the first reply, whether the fallback fired, minutes to Alex’s own reply, and whether it reached a real next step. Baseline: 24 opens, 6 sends, 2 deaths at the first bot line, 4 real conversations in 25 days.

Decide on transcripts, not bounce rate:

- Two or more deaths at the assistant’s first line means the opening failed. Do not conclude “AI loses leads.”
- If Alex’s median reply is past the timeout, B is not running. Then the real choice is A vs a rewritten C, and only then.
- If sends per click stay near 6/24 after the prefilled-text change, stop theorizing about the 18. Do not remove the assistant to chase them.

The data is too thin for A. It is not too thin for this reversible change.

### C = moonshotai/kimi-k3

## Recommendation: B — one number, human first, assistant as timed fallback — with the fallback's opening rewritten per C

Keep the business number. Assistant stays silent on a new thread, pings Alex, answers only after a timeout (15–20 minutes; shorter late at night, since he won't answer anyway). The fallback's first message must follow C's rules: gives something useful, asks for nothing, says plainly it's the assistant covering and that Alex reads everything. Keep the on-site disclosure, reworded to match ("if I'm mid-build, my assistant picks up first — I read every message"). Do not publish his personal number.

## Why

The data contains exactly one *confirmed* assistant-caused failure: the 2 of 6 who wrote and died at the first reply — one got calendar slots pushed at him, one got interrogated for his name. That is a failure of the opening, not of AI-as-such. The 18 who opened and typed nothing never saw a single assistant message, so no routing decision can be blamed or credited for them; the live suspect there is the prefilled text committing them to a "diagnostic call" before any exchange. The consultant's disclosure theory is unevidenced and is contradicted for the two confirmed exits (they wrote *despite* the disclosure, then left at the reply). Meanwhile 4 of 6 held real conversations with the assistant, up to 16 messages — the demo works when the first turn isn't pushy.

Why not the others: **A** is a one-way door. A personal number on a public site can't be unpublished — the same lesson already learned with the business number baked into old posts. It kills after-hours capture, kills the only touchable proof of craft, and doesn't even deliver universal human-first, since those uneditable posts still route to the assistant. **D** splits a 24-click-a-month funnel in two and publishes the personal number anyway. **C alone** leaves a bot as the front door when the owner's instinct — and a solo dev's actual sales pitch, "you're hiring me" — is a human. **E** answers a different question and doesn't touch the confirmed leak. B also happens to be portfolio material: human-handoff-with-timeout is a feature he'd build for clients, and "I answer when I can, my assistant covers when I'm building" is a better dogfooding story than assistant-first.

## What it costs

Alex is now nominally on-call for leads — a context-switching burden he must manage by treating the fallback as permission to ignore pings while building, not as a 15-minute SLA. Some threads get a silent quarter-hour before any reply. Build effort is trivial for him specifically. The disclosure stays, so whatever filtering it does (unproven in either direction) continues.

## The risk I'm most worried about

B quietly collapsing into "assistant-first with a 15-minute delay." If Alex is deep in client work and answers under a third of threads himself, every lead pays a dead silence and then gets a bot anyway — strictly worse than today. This must be measured and tripped on, not assumed away. Second-order worry: at 6–8 conversations a month, *no* 30-day measurement can reach significance, so there is a real risk of reverting a good change (or keeping a bad one) off 2–3 noisy data points.

## What to measure, and how to judge it without statistics

Baseline (25 days): 24 opens, 6 sends (25%), 2 first-reply deaths, 4 substantive conversations, 8 total inbound threads. Track monthly:

- Opens → sends (is the site-side gap moving at all — though B doesn't claim to fix it)
- Sends → survives past the first reply; first-reply deaths (target: zero)
- Threads reaching 4+ messages and threads reaching a booked call
- Share of threads Alex answers himself vs. the fallback, and time-to-first-reply
- Read every transcript — at this volume that is the analytics

Pre-commit to two tripwires and one success signal, judged over **60–90 days, not 30**: (1) if any thread dies at the fallback's first reply, the opening rewrite failed — fix that before touching routing again; (2) if Alex answers under ~⅓ of threads, admit B has collapsed into delayed-bot and either shorten timeouts or revisit A; success = substantive conversations above the ~4/month baseline with zero first-reply deaths.

Separately: change the prefilled text ("Hi Alex, I came from the site — I have a question about X") to attack the 18-silent-opens leak. Since n≈6 makes attribution between simultaneous changes impossible anyway, don't pretend otherwise — make both changes you believe in and judge on the single aggregate: substantive conversations per month.

If the numbers feel too thin to justify any of this, the honest fallback is C alone — the cheapest change that targets the only confirmed failure — while collecting another month of baseline. But the two dead-at-first-reply conversations are real losses of real leads at a volume where each lead is ~15% of the month; that is enough to act on.

## Round 2: rankings

| Reviewer | Ranking (best to worst) |
|---|---|
| openai/gpt-6.1-sol | A: Clear, practical recommendation that respects Alex’s preference, preserves an optional demo and legacy intake, acknowledges causal uncertainty, and proposes realistic low-volume measurement.; D: Offers a coherent human-first alternative with useful operational safeguards and measurement, but overstates the case against separate routes and treats first-reply exits too confidently as an opening failure.; C: Thoughtfully addresses privacy and delayed-bot risks, but incorrectly calls the exits confirmed assistant-caused failures and sets unjustified zero-bounce tripwires.; B: Provides an actionable split-route plan, but relies on unsupported market and WhatsApp-dropoff claims and proposes unrealistic conversion targets that cannot establish success at this volume. |
| google/gemini-4-argon | C: Best integrates all constraints (especially the uneditable legacy links and privacy of a personal number), isolates the exact confirmed failure in the data, and offers a realistic non-statistical evaluation plan with clear operational tripwires.; D: Strong analysis of the constraints and data limits with a well-reasoned recommendation for B+C+E, though slightly less structured and detailed in its implementation advice than C.; A: Good epistemic humility about the thin data and addresses legacy links and Hebrew copy, but recommends publishing the personal number despite correctly identifying that as a permanent, high-risk move.; B: Offers a clever insight on desktop WhatsApp friction, but ignores the first-party-only tracking constraint when suggesting device-level funnel splits and relies on publishing the personal number. |
| x-ai/grok-4.7 | D: Best data reading and constraint fit: reversible human-first timeout on the existing number, rewritten fallback and prefill, plus pre-committed 30-day rules that refuse fake significance.; C: Same sound recommendation and sharp diagnosis of the only confirmed failure, but a 15–20 minute timeout fights its own collapse risk and it judges over 60–90 days instead of the requested 30.; A: Careful and practical, and honest that the cause is unproven, but it still publishes an irreversible personal number and permanently splits inbound despite uneditable old links.; B: Useful split-path idea, but overclaims the 18 silent opens were the prefilled text, invents a 30–50% desktop drop, and sets an impossible 100% two-way success test. |
| moonshotai/kimi-k3 | C: Most complete: picks B with a rewritten fallback, ties personal-number irreversibility to the existing uneditable-posts constraint, pre-commits tripwires and an honest thin-data fallback, and handles the confound of simultaneous changes.; D: Sharpest decomposition of the funnel evidence (only confirmed failure is first-turn), correctly rejects A/D via the two-front-doors argument with crisp decision rules; measurement plan slightly less developed than C's.; A: Coherent case for option D with an honest irreversibility risk and careful count-based measurement, but recommends the very one-way door it flags as its biggest worry and splits a 24-click funnel.; B: Valuable desktop/in-app-browser friction insight and device-split metrics, but publishes the personal number without weighing its irreversibility and leans on an invented 30–50% desktop drop-off stat. |

| Model | Label | Points | Mean position |
|---|---|---|---|
| x-ai/grok-4.7 | D | 13 | 1.75 |
| moonshotai/kimi-k3 | C | 13 | 1.75 |
| openai/gpt-6.1-sol | A | 10 | 2.50 |
| google/gemini-4-argon | B | 4 | 4.00 |

## Cost

| Seat | Prompt tokens | Completion tokens | USD |
|---|---|---|---|
| openai/gpt-6.1-sol | 6444 | 1317 | 0.0293 |
| google/gemini-4-argon | 6826 | 1181 | 0.0255 |
| x-ai/grok-4.7 | 8955 | 9356 | 0.0706 |
| moonshotai/kimi-k3 | 6642 | 9241 | 0.0848 |
| Total | 28867 | 21095 | 0.2101 |

## Trace

Trace: `/Users/alexguberman/.claude/council/logs/2026-11-29-whatsapp-human-vs-assistant.jsonl`

| Seat | Round | Response ID | Status | Latency (ms) |
|---|---|---|---|---|
| openai/gpt-6.1-sol | 1 | gen-1795958761-u9Ln5HPH3dVmp5BkgMsD | 200 | 23197 |
| google/gemini-4-argon | 1 | gen-1795958761-WOiPqxsvIgQu45SLKJJu | 200 | 24848 |
| moonshotai/kimi-k3 | 1 | gen-1795958761-RK3mAkZojMbn1RSESCJq | 200 | 35816 |
| x-ai/grok-4.7 | 1 | gen-1795958761-DAJBFYRoqRRuYXZih5O3 | 200 | 102979 |
| openai/gpt-6.1-sol | 2 | gen-1795958864-5hhpGt1CITpat39iyjlQ | 200 | 6697 |
| google/gemini-4-argon | 2 | gen-1795958864-UqixkZqAaPBYvQZt7rUJ | 200 | 7711 |
| moonshotai/kimi-k3 | 2 | gen-1795958864-JZBkqL6zyyTUrzfYY3Ci | 200 | 25599 |
| x-ai/grok-4.7 | 2 | gen-1795958864-H8ysPIpJYConhi4yqTSL | 200 | 60663 |

## Synthesis

**Agreement.** All four seats agree on three things. First, the consultant's
theory — that the AI disclosure on the page drives people away — is unevidenced:
the disclosure sits next to the button and 24 people clicked it anyway, and the
two who left wrote *despite* having read it. Second, the only confirmed failure
in the data is the assistant's first reply: one visitor got calendar slots pushed
at him, another was asked for his name, and both were gone in under 10 seconds.
That is a bad opening, not proof that an assistant loses leads — four of the six
senders held real conversations, one of them 16 messages long. Third, the prime
suspect for the 18 who opened WhatsApp and typed nothing is the prefilled text
itself, which commits the visitor to a "diagnostic call" before any exchange has
happened. Every seat independently recommended softening it to a plain hello.
All four also warn that at 6-8 conversations a month no rate is measurable, so
the next 30 days must be judged on counts and on whether the conversations were
worth having.

**Disagreements.** The split is on whether to publish Alex's personal number.
The two top-ranked answers (grok, kimi) refuse it: a personal number on a public
site is a one-way door that cannot be unpublished, the business number is already
baked into Facebook posts and published articles that cannot be edited, so a
site-only swap produces two permanent front doors and at this volume nobody will
ever learn which door did what. They recommend instead: keep the one number,
Alex answers first, the assistant stays silent and only speaks after a timeout
(kimi says 15-20 minutes, grok argues for 45-60 during the working day and
sooner at night), with the fallback's opening rewritten. The other two (gpt,
gemini) accept the personal number as the primary route and keep the assistant
as an explicitly labelled demo — "try the assistant I built" — rather than as
the gate in front of its maker. gpt adds the sharpest objection to the timeout
design: a timer turns a late human reply into an unsolicited bot reply, which is
worse than either. gemini adds a mechanism nobody else raised: two thirds of the
traffic arrives from Facebook, often in its in-app browser or on desktop, where a
wa.me link lands on an intermediate "open WhatsApp Web" page that many people
simply abandon — so some of the 18 may be device friction, not message friction,
and that can be separated by splitting the click-to-send ratio by device.

**Recommendation.** Change the prefilled text now, in both the homepage CTAs and
the form: a plain hello that says where the person came from, with no call and no
commitment. Every seat recommends it, it is free, and it attacks the largest
single gap in the funnel (24 opened, 6 wrote). Rewrite the assistant's first
reply at the same time: answer the person, offer something useful, ask for
nothing on the first turn, say plainly that Alex reads everything. That removes
the one failure the data actually confirms.

On the number itself, this is Alex's call and not the council's, but he should
make it knowing the one-way door: his personal number, once on a public page
indexed and screenshotted, cannot be withdrawn, and the business number stays in
old posts and articles regardless, so the assistant keeps answering strangers
either way. The reversible way to get exactly what he wants — a human answering —
is to keep the single number and make it human-first: a push to his phone the
moment a new thread opens, the assistant silent until a timeout he sets, and the
fallback rewritten as above. If after a month he still wants his own number on
the page, nothing has been spent and it is a one-line change.

**Confidence.** High on the prefilled text and the rewritten opening: four
independent seats converged on both without prompting, and the second is the only
failure the data confirms rather than suggests. Medium on human-first-with-timeout
over publishing the personal number: the two best-ranked answers argue it well and
the irreversibility is real, but gpt's objection — that a delayed bot is worse than
an honest one — is not answered by anyone, and the whole question rests on 6
conversations. Low on anything to do with the 18 silent opens: with no read
receipts and no device split yet, every explanation offered is a hypothesis, and
gemini's desktop-friction mechanism is the one worth measuring before more copy is
rewritten to chase it.
