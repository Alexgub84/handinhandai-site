# Work order 302: one new question on the workshop page, the running costs

Issue: https://github.com/Alexgub84/handinhandai-site/issues/302
Worktree: /Users/alexguberman/Projects/handinhandai-site/.claude/worktrees/w302 , branch feat/issue-302-workshop-running-costs, base origin/main. Work only here.

## His words (23 Dec 2026, verbatim)
"We may mention there that like the payment for the storing and what else do we need? It's on participants, and it's I don't know for now. We need to check exactly railway cost or other service cost. So we need to write something. We'll decide later."

## Purpose
A business owner reading the page must know before paying that keeping the system running costs money every month, that this is theirs to pay and not part of the workshop price. No amount is stated: none is decided.

## Rulings (settled)
1. In src/pages/workshops.astro, in the questions array, add this entry immediately before the entry with slug "cancel", exactly:
   `{ slug: "running-cost", q: "כמה עולה להחזיק את המערכת אחרי הסדנה?", a: "המערכת יושבת על אחסון ועל כמה שירותים, והם בתשלום חודשי. משלמים אותו ישירות לספקים, והוא לא כלול במחיר הסדנה. את הסכומים המדויקים אני נותן לכם לפני הסדנה." },`
2. Nothing else on the page changes. No CSS. The existing loop gives the question its analytics label workshops-faq-running-cost.
3. Tests: in tests/workshops.spec.ts update any assertion that counts the questions or lists their slugs or labels, and add an assertion that the new question and its label are on the page. There is no Playwright browser on this Mac and you must not install one; the suite runs in CI. Do not claim it passed.
4. Docs in the same commit: a dated line in docs/analytics/site-changes.md (new question, new label workshops-faq-running-cost); append his words above and "Issue #302" to docs/decisions/DECISIONS.md under "2026-12-23, running costs after the workshop"; commit this order file too.

## File map
src/pages/workshops.astro, tests/workshops.spec.ts, docs/analytics/site-changes.md, docs/decisions/DECISIONS.md, docs/work-orders/302-workshop-running-costs.md

## Acceptance
1. `npm run build 2>&1 | tail -5` exits 0.
2. `grep -c "workshops-faq-running-cost" dist/workshops/index.html` is 1, and `grep -c "כמה עולה להחזיק את המערכת אחרי הסדנה" dist/workshops/index.html` is at least 1.
3. `npx tsc --noEmit -p . 2>&1 | tail -5` shows no error.

## Limits
Commit (Conventional Commits, "(#302)") and push. Do NOT open the PR, merge or deploy. Stop at 60 turns. Final report at most 300 tokens: acceptance output, test assertions changed, commit hash, RISK.
