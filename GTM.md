# Meterline LLM Cost Optimizer — Go-To-Market

*By HARSHIT RAJ, KIIT CSE student. Meterline is fictional (Credex assignment); no customers or interviews yet. Figures are targets to test, not results.*

## Target user

Primary: Head of Engineering, founding engineer, or CTO at a seed-to-Series-B AI SaaS company (10–100 employees) spending $1,000–$50,000/month on LLM APIs. They own gross margin but aren't FinOps specialists. Secondary: the founder/finance lead who forwards the report internally. Below $1,000/month, savings rarely justify a call; above $50,000/month, procurement wants a bespoke audit, so the tool is a door-opener.

## Trigger moment and search behaviour

Trigger: bill shock — an invoice jumps after a launch, finance asks why AI COGS outgrew revenue, a model price changes, or a new feature needs a model choice. They search "OpenAI API cost too high," "Claude Sonnet vs GPT-5 mini cost," "prompt caching savings calculator," "batch API discount," "how to reduce LLM costs." Answer those queries with a calculator, not a blog post: enter model, requests, tokens; get current vs. optimised cost, split by downgrade, caching, batch, and routing.

## Where they already are

- **Communities:** Hacker News (Show HN), Indie Hackers, r/LocalLLaMA, r/LLMDevs, and r/SaaS — posting teardown-style findings, never drive-by links, and following each community's self-promotion rules.
- **Discords:** Latent Space, LangChain, and LlamaIndex Discords, where practitioners ask which model to route to; answer the question first, link only when directly relevant.
- **Newsletters to pitch (not buy):** TLDR AI, Ben's Bites, Latent Space, and The Rundown AI — pitch a data story ("what 100 workloads could save"), not an ad.
- **X:** build and engage a public list of AI-infra operators — for example swyx (Latent Space), Simon Willison, Harrison Chase (LangChain), and Jerry Liu (LlamaIndex) — replying with useful cost breakdowns on model-release days, when pricing comparisons spike.

## First 100 users in 30 days, no paid budget

A "user" means a completed report, not a page view.

- **Days 1–7 — hand-to-hand (target 25):** personally message 40 builders in the Discords above who recently discussed model costs; offer to run their numbers and send a shareable report. Post one honest teardown on Indie Hackers.
- **Days 8–14 — public launch (target 35):** Show HN post ("I built a free LLM cost optimizer — tell me where the math is wrong"), one r/LocalLLaMA and one r/LLMDevs post with a worked example, and an X thread repricing a realistic chat workload lever by lever.
- **Days 15–21 — search surface (target 20):** publish free calculator pages for the top comparison queries ("Sonnet 4.5 vs GPT-5 mini cost calculator"), each pre-filled and shareable; pitch the aggregate findings to the newsletters above.
- **Days 22–30 — compounding (target 20):** ask every report recipient to share their link with the person who owns the bill; follow up non-responders once; publish "what we learned from the first 100 reports" (anonymised, only with consent).

## The Meterline-only channel

Assuming Meterline already sells LLM credits/committed capacity, embed the optimizer in its checkout, top-up, and renewal flow, pre-filled (with consent) from actual Meterline usage. A generic calculator cannot do this: it lacks the customer's real spend and can't quote an immediate committed-capacity price locking in the saving just found. "Talk to Meterline" becomes one click from transaction. If Meterline has no customers yet, this channel doesn't exist and the plan above must carry the first 100 alone — state that dependency, don't hide it.

## What good looks like in week 1

Good, not guaranteed: 300 landing visits, 40 completed reports (about 13% of visits), 10 email captures, 4 qualified leads (work email, $1,000+/month spend), 2 booked calls, and 5 shared report links. Just as important: at least 5 substantive corrections or feature requests, because pricing accuracy is the trust bottleneck. If completions are high but qualified leads are near zero, the audience is hobbyists, not buyers — that is a targeting failure, not a traffic success.
