# Work order: #287 part 3, a real PayMe sandbox run

Purpose: prove the checkout against PayMe's real sandbox, without Alex. Alex, 2026-12-21: "No, I won't be able to do it right now. So you need to do." The research (docs/specs/course-payments-research.md, "Second pass") found PayMe's public demo seller key in its docs returns HTTP 200 from sandbox generate-sale. Use that published demo key only, put it in an untracked .dev.vars (PAYME_ENV=sandbox), never commit it.

Steps
1. Run the site with Cloudflare Pages Functions locally (`npx wrangler pages dev dist` after `npm run build`; wrangler is already a dependency or use npx with an exact version). POST /api/checkout, get a sandbox sale url.
2. Open that url in Alex's Brave (claude-in-chrome tools, own tab, close it after) and pay with PayMe's published sandbox test card from its docs: one success, one decline card if PayMe documents one. Never a real card. Screenshot the hosted page and the result.
3. The callback cannot reach localhost: replay it by POSTing PayMe's documented callback form fields (sale-complete, with the real payme_sale_id from step 2) to the local /api/payme-callback, and confirm the log line says paid after getSale checked the real sandbox. If getSale's real response shape differs from the code, fix functions/lib/payme.ts and its fake and tests to match (this is expected work, in scope).
4. Refund the successful sale with scripts/payme-refund.mjs against sandbox; record the response; replay a refund callback.
Write the evidence (requests and responses with keys masked, log lines, screenshot paths) to docs/specs/payme-sandbox-run.md.

Acceptance: `node --experimental-strip-types --test functions/lib/payme.test.ts` passes; `npm run build` exits 0; docs/specs/payme-sandbox-run.md shows a paid, a declined (if possible) and a refunded sandbox sale.
File map: functions/lib/payme.ts, functions/lib/payme.test.ts, functions/api/*.ts only if needed, scripts/payme-refund.mjs, docs/specs/payme-sandbox-run.md. Branch feat/issue-287-claude-course-page, worktree .claude/worktrees/w287. Stop at 150 turns. Report under 1,500 tokens with SKIPPED and RISK.
