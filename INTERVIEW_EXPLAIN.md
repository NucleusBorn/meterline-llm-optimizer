# Meterline — explain it simply (interview script)

## 30-second version (say this first)
"Meterline is a free website. A team tells it which AI model they use, how many requests they make, and how big each request is. It calculates their monthly bill, then shows cheaper ways to get the same quality of work, and how much each change saves. No login. They only give an email after seeing the result, if they want the report saved."

## 2-minute version
1. **Problem:** Teams pay for AI APIs every month, but most don't know if they're overpaying. A flagship model for a simple job is like taking a taxi for 200 metres.
2. **Input:** The user describes their work in plain English, or fills a form: model, requests per month, input/output tokens, task type, quality needed, repeated prompt share, and how much can wait up to 24 hours.
3. **Engine:** Simple maths, not AI guessing. Cost = requests × tokens × price per token, using published provider prices. Then five savings levers, one by one.
4. **Output:** Current cost, optimised cost, yearly saving, a chart of which lever saved what, and a shareable link. If savings are small, it honestly says "you're already efficient."
5. **Lead capture:** Email is asked only after results. That's the business point for Meterline: a useful free tool that brings in customers.

## The five levers (memorise this order)
1. **Downgrade** — use the cheapest model that still meets the quality tier.
2. **Caching** — repeated prompt parts are billed at the cheaper cache price.
3. **Batch** — work that can wait 24 hours gets the batch discount.
4. **Routing** — easy requests go to a small model, hard ones stay.
5. **Committed capacity** — a stated flat 20% assumption, labelled as an assumption.

Key line: **"Each lever applies to the remaining cost, so savings never double-count. The lever savings always add up exactly to the total saving — there's a test for that."**

Memory hook — **D-C-B-R-C**: **D**owngrade, **C**ache, **B**atch, **R**oute, **C**ommit. If you forget everything else, say: "Right model, reuse repeats, wait if you can, easy jobs to small model, bulk discount last."

## Likely questions, simple answers
- **Why not let an LLM calculate savings?** "Money maths must be exact and repeatable. An LLM can invent a price. So AI only helps read the user's description; a normal program does all calculations."
- **What if AI intake fails?** "A built-in parser reads the description instead, marks guessed fields, and the user can edit them. The tool works with AI completely off."
- **Why TypeScript?** "It catches mistakes before running, like passing text where a number belongs. I first shipped JavaScript for speed, then migrated to strict TypeScript after submission — that's in the build log, honestly."
- **How do you avoid recommending a worse model?** "Models have quality tiers from benchmark evidence. Frontier work never gets a mid-tier model. If saving is over 80%, we flag low confidence and tell the user to test 100 of their own prompts first."
- **Where do prices come from?** "Official provider pricing pages, listed in PRICING_SOURCES.md with the date checked. Unknown new models get an estimated price, clearly labelled estimate."
- **Backend?** "Simplest setup is one environment variable, a webhook URL, and leads are saved there. Supabase and email are optional extras. With no keys it still works and honestly says stored in memory only. No secrets in the repo."
- **Share link privacy?** "The link contains models, volumes and savings only. Email and company are stripped out by construction — there's a test."
- **Abuse protection?** "Input size cap, per-IP rate limit, and a hard $5/day cap on AI intake cost, then it falls back to the parser."
- **What did customer conversations teach you?** "Three real users. One pays $150–300/month and said accuracy matters more than saving 60%. One pays $20/month and wastes money on revisions. One estimates about $18/month — 2M input plus 500k output tokens — and wants the maths shown transparently. So: quality warnings, task breakdowns, and every estimate labelled."
- **Weaknesses?** Say them plainly: "Commit days were 4 of 5. Demo and TypeScript were finished after submission. Backend needs env keys to activate. Prices need regular re-checking."
- **If 10,000 users/day?** "Engine is pure functions, so it scales. I'd move leads to Postgres, cache identical intakes, and store share reports server-side with short links."

## Numbers to remember
- Sample: $6,750/month → about $168/month, ~98% saving (flagged low confidence, test first). Prerna estimate: $8 input + $10 output = ~$18/month.
- 6 providers, flagship/mid/small each. Tests cover no-double-counting, tier blocking, parser, share privacy, lead storage/email.
- Live: https://meterline-llm-optimizer.vercel.app/
