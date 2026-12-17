# Keyword brief — Hebrew model on a rented GPU (issue #275)

Gate 1 for the guide on running DictaLM 3.0 24B with vLLM on an hourly-rented
NVIDIA L40, reached over a private network, tested for Hebrew quality and
load, and hibernated to stop paying. All reads below are live, on the real
Hebrew Google results page (`hl=iw&gl=il`), done in this session on
**2026-12-17**, logged into Alex's own Brave profile. Source for the subject
matter: `local/onprem-guide/source-en.md` (Alex's first-hand account,
issue #275).

---

## Queries read (11 candidates, all 2026-12-17)

| Query | Autocomplete recognises it? | AI Overview | PAA box | Verdict |
|---|---|---|---|---|
| `מודל שפה בעברית` | Yes — own suggestions | Yes, cites Dicta/Geektime/Google for Developers | None seen | CROWDED (brand/overview intent) |
| `מודל AI בעברית` | Yes — own suggestions | Yes, same cluster + "which AI is best" comparisons | None seen | CROWDED |
| `AI פרטי לעסק` | Yes — own suggestions | Yes, explicitly names the on-prem option, cites an implementation agency | None seen | CROWDED — 4 sponsored ads, dominated by AI-implementation consultancies selling the build |
| `להריץ מודל שפה מקומי` | No exact match — fell back to generic `מודל שפה...` completions | Yes, entirely Ollama/LM Studio/llama.cpp, home-PC framing | None seen | CONTESTED — real guide-shaped SERP, owned by Ollama/home-computer content |
| `שרת AI לעסק` | Partial (`שרת AI לעסקים`) | Yes, framed as buying/leasing a physical GPU server (₪150k–₪420k) | None seen | CROWDED — capex hardware-purchase intent, wrong shape entirely |
| `DictaLM` | Yes — strong, including `dictalm 3.0 24b thinking` verbatim | Yes, factual model description, cites Dicta/Hugging Face | None seen | OPEN for deployment angle — every result is about the model itself (official page, Hugging Face, arXiv, news), none about running it |
| `מודל שפה פתוח בעברית` | Weak (`בעברית` only) | Yes, same Dicta-dominated cluster, explicitly mentions on-prem running | None seen | CROWDED — same incumbents as query 1 |
| `בינה מלאכותית ללא ענן` | None — autocomplete reads it as unrelated ("ללא רישום/הרשמה") | Yes (SERP itself is relevant despite the autocomplete miss) | None seen | Mixed — real content exists (on-device/edge AI, one direct "buy hardware instead of renting" competitor, Zanus AI) but intent skews mobile/edge, not business server |
| `GPU בהשכרה` | None exact — Google silently broadens to `GPU להשכרה` | Yes, a price-comparison answer across rental marketplaces (OrcaRouter, Hostinger, Kryptex, onie.net) | None seen | OPEN for a how-to, but the query itself is shopping/comparison intent, not "how do I use this for AI" |
| `vLLM` | Yes, but entirely English/technical (`vllm github`, `vllm docker`) | Yes, in English, cites GitHub/AWS/Red Hat/PyTorch | None seen | CROWDED and not a Hebrew query at all — no Hebrew content anywhere on page one |
| `ollama בעברית` | Weak (`בעברית` only) | Yes, confirms Ollama is the default answer to "run a model locally," one community Hebrew-tuned model (`kfirmarcob/israel`) | None seen | CROWDED — same Ollama/home-PC incumbents as query 4 |

**No query in this set showed an "אנשים שאלו גם" (People Also Ask) box.**
Every one of the eleven produced a Gemini-style AI Overview instead, and nine
of eleven cited at least one live source. Related-searches boxes
("אנשים חיפשו גם") are recorded below where relevant.

---

## What the incumbents actually say

Three separate, non-overlapping camps own this space, and none of them covers
what this guide covers:

1. **Dicta's own pages and the tech press** (`dicta.org.il`, Geektime,
   mitmachim.top, Hugging Face, arXiv) answer "what is DictaLM" — model
   sizes, license, benchmark claims. None show it running.
2. **Ollama/home-computer guides** (`aluf.co.il`, `johnbryce.co.il`,
   `pelegdror.com`, `wiki-ai.co.il`, Reddit r/WebAfterAI) answer "how do I
   run a model locally" — but "locally" means a laptop or home PC with
   Ollama, 7B–8B models, no concept of a rented cloud card, vLLM, or a
   business's Hebrew-quality bar. `wishgoods.co.il` ("מודל שפה מקומי
   לארגונים בישראל") is the one enterprise-framed competitor in this camp,
   but reads as a model-selection overview, not a build log.
3. **AI-implementation agencies** (`codeandcore.co.il`,
   `accesstech.co.il`, Binovate, Barak AI, Dofinity, plus four paid ads on
   `AI פרטי לעסק` alone) answer "who do I pay to build this" — on-prem LLM
   servers positioned as a 5,000–25,000 ₪ one-time build, or a ₪150k–₪420k
   hardware purchase (`שרת AI לעסק`). Nobody in this camp publishes a real
   number for "try it first before you commit."

No page anywhere in the eleven reads combines: a rented-by-the-hour GPU, the
vLLM-over-Ollama reasoning (context-length ceiling, not just speed), a
Hebrew-specific quality and load test, and the hibernate-don't-buy economics
— with real, stated figures ($1/hour, ~$3.11 total spent).

---

## Primary query

`AI פרטי לעסק`

Chosen over `להריץ מודל שפה מקומי` because it matches the actual question in
the brief ("can I have a private AI that doesn't send my data to someone
else's cloud, and what does it take") word for word, and because its own AI
Overview explicitly frames the on-prem LLM-server option — this guide answers
that exact fork with a cheaper, reversible, rent-first path nobody else on
page one shows. Accepted going in that this query is commercially crowded
(sponsored ads, agency landing pages): the article is not expected to outrank
the ads, but to be the one organic, first-hand, cost-transparent answer
sitting beside them — and a plausible AI Overview citation, since the
Overview already names a specific agency by URL for the on-prem answer.

## Secondary queries

- `להריץ מודל שפה מקומי` — real search volume, guide-shaped SERP (not ads),
  but every incumbent assumes a home PC and Ollama; this guide is the one
  that answers it with a rented card and a production server instead.
- `DictaLM` / `DictaLM 3.0` — confirmed real, specific demand
  (`dictalm 3.0 24b thinking` appeared verbatim in autocomplete); wide open
  for "how to deploy it," since every current result is about the model, not
  running it.
- `GPU בהשכרה` — real demand, thin Hebrew content on "what do I actually do
  with a rented GPU once I have one"; the marketplaces answer price, not use.

## Questions the article should answer

No query produced a PAA box, so these come from what the AI Overviews
themselves kept asking the reader to clarify, and from the three camps' blind
spots above:

- "כמה זה עולה בפועל להריץ מודל שפה בעברית בלי לקנות חומרה?" (what a rented
  card by the hour actually costs, with the real total)
- "האם מודל שפה בעברית חייב לרוץ אצלי במשרד כדי שהמידע לא ייצא?" (private
  network + key vs. physical on-prem — the false dichotomy every camp above
  assumes)
- "למה לא Ollama?" (the context-length ceiling, not a speed claim — directly
  contradicts the dominant Ollama/home-PC camp)
- "מה קורה כשמפסיקים להשתמש — האם ממשיכים לשלם?" (hibernate vs. stop, the
  one mechanic no rental marketplace explains)

## The angle only this desk can take

A first-hand, dated build log with real receipts, sitting between the three
existing camps instead of inside any one of them:

1. **Rent, test, then decide** — not buy a ₪150k server, not pay an agency
   5,000–25,000 ₪ to build one, not assume a laptop can do it. One L40 at
   $1/hour, shut down between sessions, for a total spend (four runs) of
   about $3.11.
2. **vLLM over Ollama is a ceiling, not a speed difference** — 64,000 usable
   tokens vs. 2,000, which matters specifically for Hebrew's ~2.3
   tokens-per-word ratio on this tokenizer. Every Ollama guide on page one
   is silent on this because it never serves long documents.
3. **Private without on-prem** — the model's port never touches the public
   internet; a private network connection plus a key does the job a
   ₪150k-₪420k physical server is pitched for.
4. **A real Hebrew quality and load test, with the numbers** — 24/30 (80%)
   on a fixed Hebrew suite, 28-60 tokens/sec depending on card size and
   concurrency. No competitor page shows a number here at all.

## Risks

- `AI פרטי לעסק` is commercially crowded with paid ads and consultancy
  landing pages; this article competes as the organic, cost-transparent
  answer, not as a top paid result. Judged worth it because the AI Overview
  already cites a named agency by URL for the on-prem answer — a dated,
  first-hand page is a credible alternative citation.
- The DictaLM-specific figures (hourly rate, model size, benchmark pass
  rate) are all time-sensitive; every platform fact must trace to
  `local/onprem-guide/source-en.md` and carry `lastVerified` as the date in
  that source document, not a model's guess.
- `GPU בהשכרה` and `להריץ מודל שפה מקומי` are secondary, not primary, because
  neither matches the reader's actual question as closely as `AI פרטי לעסק`
  does — they are included because their SERPs are more guide-shaped and
  less ad-crowded, giving the article more than one real door in.
