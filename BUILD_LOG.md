# Build Log

Assignment received 2026-12-21, replied "Sure, I will submit" 2026-12-22, build started 2026-12-23. Deadline 2026-12-27 23:59 IST. Entries below are filled honestly as each day happens; future days are TODO, not backfilled.

## Day 1 — 2026-12-23
**Hours worked:** 3
**Shipped today:** Model catalogue (6 providers × flagship/mid/small), deterministic cost engine with sequential no-double-count levers, plain-English parser + schema validation, intake/lead API handlers with rate limiting and daily LLM cap, vanilla JS UI with multi-line form, results, lever chart, share URL, lead capture, 14 tests passing, CI workflow, docs skeleton.
**Learned:** Downgrade choice must rank by effective post-cache cost, not list price, or caching savings vanish.
**Stuck on:** Customer conversations still TODO (must be real people); deployment and demo video pending.
**Tomorrow:** Deploy live URL, screenshots, Lighthouse check, start customer conversations.

## Day 2 — 2026-12-24
**Hours worked:** not logged
**Shipped today:** Uploaded the cost-engine tests, API handlers, CI workflow and .gitignore to the public repo (commit day 2 of 5). Sent customer-conversation outreach to 18 real LLM API users (13 emails, 5 Instagram DMs), asking for replies by 26 Dec.
**Learned:** Reaching people who actually pay for LLM APIs is the hard part of this assignment, not finding people who use AI tools.
**Stuck on:** No outreach replies yet by the evening check; live deployment and demo video still pending.
**Tomorrow:** Widen outreach if replies are thin, keep the commit streak going, deploy live.

## Day 3 — 2026-12-25
**Hours worked:** not logged (travelling Ranchi to Patna today)
**Shipped today:** Widened outreach to 30 people contacted in total, including solo founders on X after a respondent suggested that route. Logged the first real reply in CUSTOMER_CONVERSATIONS.md.
**Learned:** Some indie builders pay nothing out of pocket because startup-program credits cover their LLM bill, and at small scale the underlying cost can be only a few dollars per user per month — so a cost optimizer has to be honest about when there is nothing worth optimizing.
**Stuck on:** Still need 3 conversations with people who actually pay for LLM APIs; replies are due by 26 Dec. Live deployment and demo video still pending.
**Tomorrow:** Follow up replies, deploy live URL, record demo.

## Day 4 — 2026-12-26
**Hours worked:** 0
**Shipped today:** No commit on 26 Dec (honest miss — deployment prep done locally, upload awaited approval).
**Learned:** Approval-gated uploads can cost a commit day; deploy earlier.
**Stuck on:** Customer conversation replies.
**Tomorrow:** Deploy, detector, submit.

## Day 5 — 2026-12-27
**Hours worked:** 0
**Shipped today:** Deployed live on Vercel, model detector added, final submission.
**Learned:** Approval-gated uploads can cost a commit day; deploy earlier.
**Stuck on:** Customer conversation replies.
**Tomorrow:** Submit Google Form.

## 2026-12-27 — submission day
**Shipped:** Live deployment on Vercel (https://meterline-llm-optimizer.vercel.app/), AI model detector (known aliases + unknown/latest models with tier inference and estimated pricing, clearly labelled), interface polish, README live URL.
**Learned:** Render free plan required a card; Vercel Hobby deployed the vanilla app + serverless API with no card. Unknown-model handling must label estimates, never present them as fetched prices.
**Stuck on:** Customer conversations — outreach to 30 people, replies from Saurav (non-paying, credits) and Aditya (agreed, answers pending). No invented conversations.

## Post-submission — 2026-12-28
Submitted on time 2026-12-27 23:52 IST. After submission, honestly labelled improvements (not backdated): real browser screenshots and a real demo recording replaced the earlier renders/slideshow; prices re-checked against official sources and corrected (Mistral, Groq Maverick/cache, DeepSeek catalog); parser bugs fixed (GPT-5 mini/nano matching, multi-line assignment example, DeepSeek Chat task detection); model tiers corrected so Llama 4 Maverick and Mistral Large 3 are tier 2, not frontier, with a low-confidence warning on >80% savings; migrated vanilla JS → strict TypeScript with compiled JS committed; lead backend made real but env-configured (Supabase or webhook storage, Resend email, honest in-memory fallback); Vercel api/*.ts conflict fixed by moving API source to src/api/.
**Still true:** commit days were 4 of 5 (26 Dec missed); these post-submission fixes do not change what was submitted at the deadline.
