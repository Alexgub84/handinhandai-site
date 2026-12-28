# Announcement campaigns — what was published where, and when

Why this file is in the repo: `site-usage-review` reads the traffic numbers from
here, and a session asking "what caused the spike on this date" needs the answer
next to the numbers, not in someone's memory.

**What belongs here:** announcements Alex actually published — which surface,
which date, and which article they send people to. All of it describes posts
that already exist in public.

**What never belongs here:** the target research, the ranked list of groups with
their link tolerance and posting volume. That is a map of where Alex
self-promotes and how much each community will take, and this repo is public. It
lives on his Mac at `~/.claude/fb-group-posts/targets.tsv`.

## How reach is measured

**One tagged link per channel.** Alex's words of 28 Dec 2026 ask for it
(`docs/decisions/DECISIONS.md`, "2026-12-28"). For the workshop page:

`https://handinhandai.com/workshops/?utm_source=<place>&utm_medium=<how>&utm_campaign=workshops`

| `utm_source` | `utm_medium` |
|---|---|
| `facebook` | `wall`, `comment`, `group` |
| `instagram` | `bio`, `story`, `dm` |
| `whatsapp` | `dm`, `status`, `group` |

A single group is told apart by a neutral code in the campaign
(`utm_campaign=workshops-g01`); which group each code means stays off this repo.
No such link has been created or published yet.

### History: the reading of 2026-11-12, without tags

The collector records the referring host, so a reader arriving from Facebook is
counted as Facebook whether or not anything was tagged. The review on 2026-11-12,
the day after the Meta-verification post, read:

| Source | Sessions |
|---|---|
| facebook | 26 |
| direct | 13 |
| facebook.com | 1 |

and the landing pages put 26 of those sessions on
`/articles/get-verified-for-whatsapp-cloud-api` — the exact article that post
was announcing. That is the whole measurement, and it needed nothing from Alex.

The same review's Campaigns section read **"No rows in this window"** even though
the link handed out in the replies carried `utm_campaign`. The tag added nothing
a tag was supposed to add.

On that day the recipe was: note the date the post went out, note which article
it sends people to, then read sessions-from-Facebook and
sessions-landing-on-that-article for the days after.

---

## 2026-12-17 — the rented-GPU Hebrew model guide, in the replies on Alex's own post

Article: `/articles/hebrew-model-on-rented-gpu`. Alex's own post on his personal
profile (16 Dec, "every self-respecting company will have its own private AI";
100,178 views, 80 likes, 69 comments the next day) carries no link. On
2026-12-17 the three people who asked how he did it got a short Hebrew reply in
his voice with the tagged link
`?utm_source=facebook&utm_medium=comment&utm_campaign=hebrew-model-on-rented-gpu`.
Twelve commenters he had already answered himself, fifteen were reactions, four
argued cost or policy and were left to him. No group post yet.

**To measure it:** sessions with `utm_campaign=hebrew-model-on-rented-gpu`, and
sessions landing on `/articles/hebrew-model-on-rented-gpu` from 2026-12-17
onward; then the hand-off card reach and the GitHub download count for the
`self-hosted-llm-setup.zip` asset, both broken out per guide on `/stats`.

Ledger: `~/.claude/fb-replies/hebrew-model-on-rented-gpu/`.

---

## 2026-11-19 — the store-publishing skill

Article: `/articles/publish-app-to-stores`. The post carries **no link**; it asks
for the comment `אני רוצה סקיל העלאת אפליקציות` and the link goes out in the
replies. Alex is answering those himself (his ruling, 2026-11-19).

| # | Facebook group | Members | Published | Verified |
|---|---|---|---|---|
| 1 | Vibe Coding - Israel | 53,509 | 2026-11-19 | yes, permalink recorded |
| 2 | קלוד קוד - הקבוצה הרשמית (private) | 46,109 | 2026-11-19 | yes, by its own text |
| 3 | קלוד קוד - Vibe coding בישראל | 14,633 | 2026-11-19 | yes, by its own text |
| 4 | AI Agents Israel | 41,113 | 2026-11-19 | yes, by its own text |

About 155,600 group memberships, which overlap heavily — an upper bound, not an
audience. Six more Israeli groups are still to come. The wider Hebrew AI groups
and the English groups are excluded by Alex's ruling.
קלוד - הקהילה הישראלית (117,069) is held: its rules need admin approval for
self-promotion.

**To measure it:** sessions from Facebook, and sessions landing on
`/articles/publish-app-to-stores`, from 2026-11-19 onward. Then the hand-off card
reach and the GitHub download count for the store-publishing asset, both of which
`/stats` already breaks out per guide.

Ledger, post text and picture: `~/.claude/fb-group-posts/store-skill/`.

---

## 2026-11-11 — the Meta business-verification skill

Article: `/articles/get-verified-for-whatsapp-cloud-api`. Same shape: no link in
the post, the link delivered in replies to commenters. Alex posted it by hand.

| Facebook group | Published | Post |
|---|---|---|
| קלוד קוד - הקבוצה הרשמית | 2026-11-11 | `/groups/claude.code.israel/posts/3805260966296474/` |

**What it produced,** read 2026-11-12, in the 2 days after the post: 52 visitors,
42 sessions, 27 of them from Facebook, and 26 landing directly on the article
being announced. 35 of the sessions were in Israel and 30 were on a phone. 17
sessions scrolled past 90% of the article and 19 stopped inside the first
quarter.

**The replies were the delivery.** 15 people commented; 14 were answered, 4 by
Alex and 10 by the replies runner. That campaign's ledger is at
`~/.claude/fb-replies/meta-verification-skill/`, and the write-up of how it went,
including the 12 faults that became rules, is
`~/.claude/fb-replies/review-2026-11-12.md`.

This is the only campaign with reach numbers attached. It is the benchmark the
store-skill campaign should be read against: 1 group, about 46,000 members, 26
readers on the article.

## WhatsApp number and label change — deploy date of `fix/whatsapp-personal-number`

Not an announcement; a site change that affects how to read the label table
across this date. Ordered by Alex, 29 Nov 2026: "change it all to my personal
number." On deploy, every WhatsApp CTA on the site switched from the old
business number (054-505-3620, answered first by Sasha, the AI assistant) to
Alex's personal number (054-634-0926, answered by him directly), and the
default greeting changed from asking for a diagnostic call to a plain hello.
Seven homepage WhatsApp CTAs that were previously counted only by their visible
text (`בואו נדבר` top-nav, the WhatsApp contact tile, both Services tracks, the
CaseStudies closing CTA, the home About CTA, the WhyToggle CTA, the footer
CTA) gained explicit `data-track` labels (`nav-whatsapp`,
`contact-whatsapp`, `services-track-01-whatsapp`, `services-track-02-whatsapp`,
`case-studies-whatsapp`, `about-whatsapp`, `why-toggle-whatsapp`,
`footer-whatsapp`) in this change. A reviewer comparing click counts before
and after this date should expect the old text-based labels to stop and the
new named labels to start — that is this change, not a drop in traffic. The
legal identity block (`/about`, `/privacy-sasha`, the legal footer) keeps the
old business number on purpose, for Meta Business Verification. The old
business line keeps running, now with a note from Sasha pointing people to the
new personal number.

- 2026-12-10: Meta verification skill post (comment-or-DM, no link, picture) submitted to קלוד קוד ישראל - וייב קודינג (27.6k), pending admin approval. Campaign ledger ~/.claude/fb-group-posts/meta-skill-2026-12/.
- 2026-12-10: same post live in פיתוח אפליקציות (7.3k), no approval needed. Alex overrode the one-group-a-day pacing after being told.
- 2026-12-11: same post in מפרגנים כחול-לבן (11.6k, live), Claude Code IL (13.9k, pending admins), קלוד ישראל (29.8k, pending admins). בינה להשכיר allows promotion only in its Wednesday thread, not posted. Alex overrode pacing again ("post it in more groups").
