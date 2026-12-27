# Customer Conversations

Three real email conversations. Bidul Raj and the anonymous creator replied on 27 Dec 2026; the third conversation below was received on 28 Dec 2026, after the original submission, and is recorded with its actual date. No invented interviews.

## 1. Bidul Raj — LLM API user, coding/document/reasoning workflows
Date: 27 Dec 2026. Approx spend: $150–300/month, paid out of pocket, unpredictable.

He uses LLM APIs for coding assistance, complex document analysis and multi-step reasoning, mainly a flagship Pro-tier model, with lighter models for preprocessing.

Direct quotes:
- "I pay out of pocket and spend roughly $150–300/month, though it isn't very predictable."
- "Output/reasoning tokens and compounding context length" were his biggest bill surprise.
- "Prompt caching for static system prompts and reference documents cut repeat input costs noticeably."
- "Routing basic tasks (like extraction or simple formatting) to a smaller, cheaper model also helped."
- "Saving 60% doesn't matter if accuracy tanks."

Surprising: batching was impractical for interactive flows, and cheaper models on hard reasoning caused retries that erased savings.
Product change: Meterline shows lever-by-lever savings, confidence/quality risk, and test-before-switching guidance instead of only a headline percentage.

## 2. Anonymous content/social-media creator — Claude subscription user
Date: 27 Dec 2026. Approx spend: Claude Pro $20/month, plus usage credits for heavy top-model use. Quote permission given anonymised.

She uses Claude mainly for content creation, research, writing and automating social media work. Cost is driven by long conversations, repeated revisions and generating lots of content.

Direct quotes:
- "What drives most of the cost is usage — long conversations, repeated revisions, and generating lots of content."
- "I give clearer instructions in one go, reuse good prompts, use a cheaper/faster model for simple tasks, and avoid regenerating the same thing many times."
- "A simple usage dashboard showing which tasks consume the most credits, with warnings before I hit limits, would help me spend less."

Surprising: for a subscription user, waste is behavioural — revisions and regeneration — not only model price.
Product change: Meterline includes honest already-efficient messaging and task-level breakdowns so users see which workload drives cost.

## 3. Anonymous AI developer — Google Gemini user
Date: 28 Dec 2026 (after the original submission). Quote permission given anonymised only.

She uses Google Gemini 4 Carbon for AI-powered development, coding assistance, reasoning, experimentation and complex/long-context prompts.

Estimated spend: **about $18/month — her own estimate, not a fixed bill.** She worked it out from illustrative monthly usage at the prices she quoted ($4/M input, $20/M output, $0.20/M cached input):

| Usage | Price | Cost |
|---|---|---|
| 2M input tokens | $4/M | $8 |
| 500k output tokens | $20/M | $10 |
| **Total** | | **≈ $18/month** |

She said usage is still evolving and the bill fluctuates with prompt length, response length, reasoning tokens and call frequency — so read $18 as a typical-month estimate, not an invoice.

Key points from her answers:
- Output tokens cost 5× the input price, and reasoning/thinking tokens are billed at the output rate.
- Long histories and repeated context add input cost.
- She has not comprehensively benchmarked switching, caching or batching yet, but sees promise in smaller models for simple tasks, reserving the top model for complex work, prompt/context caching, trimming history, and batching non-urgent work.
- Trust needs transparency: accurate token estimates, current per-model pricing, per-request and monthly projections, separate reasoning/cached token maths, model comparisons, savings from switching/caching/batching, a clear calculation explanation, and comparison against actual usage.

Surprising: reasoning tokens billed at output rates can dominate a bill even when visible output is short.
Product change: Meterline separates input, output and cached-input pricing in its maths, shows per-lever savings with a transparent calculation, and labels estimates as estimates.
