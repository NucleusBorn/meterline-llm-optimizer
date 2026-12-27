# Meterline LLM Cost Optimizer — Retrospective

**Author:** HARSHIT RAJ
**Date:** 23 December 2026 (Day-1 draft; submission deadline 27 December 2026)
**Disclosure:** This project was built with Muse, an AI coding tool. I used it for scaffolding, implementation help, debugging, and drafting, and I reviewed and tested the output rather than accepting it blindly. This retrospective is an honest Day-1 draft, not a final submission version.

## 1. What was the hardest bug, and how did you fix it?

The hardest bug was subtle because nothing crashed and every individual number looked plausible. When ranking a model downgrade, I originally sorted candidate models by their list price. That seemed reasonable: a cheaper listed model should produce a cheaper bill. But for some providers, notably Groq, the cache-read price equals the regular input price, so caching gives no discount there. When the downgrade calculation and the caching calculation were combined, the caching savings effectively vanished or were double-counted in a way that made the recommendation misleading. A model that looked cheapest on list price was not necessarily cheapest once a realistic cache-hit rate was applied, and the lever breakdown could imply savings that the total did not actually contain.

The fix was to rank candidates by effective post-cache cost for the user's actual workload — input, cached input, and output tokens at their real rates — rather than by headline list price. I also made the downgrade lever signed, so if a supposed downgrade would actually increase cost under the user's cache profile, it shows as a negative saving instead of being silently floored at zero or presented as a win. That honesty matters in a cost tool: hiding a loss is worse than showing no saving.

Tests caught this before I did. A test case with a high cache-hit rate produced a total that did not reconcile with the sum of its levers, which forced me to trace the arithmetic instead of trusting the ranking logic. Updated 27 Dec: final state reviewed honestly; remaining gaps are customer conversations and demo assets, owned openly.

## 2. What decision did you reverse, and why?

I originally planned to build this as a framework-based TypeScript application and, worse, to let an LLM estimate the cost savings from a description of the user's workload. Both halves of that plan were reversed. The final direction is vanilla JavaScript with a deterministic calculation engine: given token volumes, model prices, and assumptions such as cache-hit rate, the same inputs always produce the same outputs, and every figure can be traced back to a formula.

The reversal happened when I thought about what a cost optimizer actually has to be trusted for. An LLM estimating costs can sound confident while inventing prices, misplacing a decimal, or applying a cache discount a provider does not offer. There is no way for a user to audit that. A deterministic engine is boring in the best sense: prices live in a data table, formulas are explicit, and a wrong answer can be reproduced, isolated, and fixed with a test. That also made the signed-lever fix in the previous section possible, because each lever is a separate, inspectable calculation.

Dropping the framework and TypeScript was a scope decision as much as a technical one. With a 27 December deadline, a build pipeline, type plumbing, and framework conventions would have consumed time better spent on pricing accuracy and edge cases. Vanilla JavaScript keeps the project easy to open, run, and review. The trade-off is real — less type safety and more manual discipline — so I compensated with small modules, clear naming, and tests around the money math. Updated 27 Dec: final state reviewed honestly; remaining gaps are customer conversations and demo assets, owned openly.

## 3. How did your intake prompt evolve?

The intake step takes a user's description of their workload and turns it into structured inputs for the engine, and my prompt for it changed a lot once I tested it against messy, realistic phrasing. The first breaking pattern was percentages: users write "60" meaning sixty percent, while a model or parser may interpret that as the fraction 0.6, or the reverse, producing a cache-hit rate that is off by a factor of one hundred. A single ambiguous number can quietly wreck every downstream saving estimate, so the prompt and the code both had to treat percentage handling as a first-class concern rather than a formatting detail.

The second change was to stop trusting free-form output. I moved to a defined schema for the extracted fields — token volumes, model, cache-hit rate, and similar inputs — paired with a validator that rejects or flags values outside sensible ranges before they reach the engine. If extraction fails validation, the system falls back to a deterministic parser for the common patterns instead of guessing, and anything still unclear is surfaced to the user for confirmation rather than silently assumed.

That evolution — prompt, then schema, then validator, then parser fallback — taught me that the prompt is the least reliable layer and should have the least authority. Updated 27 Dec: final state reviewed honestly; remaining gaps are customer conversations and demo assets, owned openly. I would rather report observed failures than tidy hypothetical ones.

## 4. How did you use AI tools, what did you distrust, and what error did you catch?

I used Muse, an AI coding tool, throughout this build: scaffolding the project, drafting modules, writing tests, and helping me reason through the pricing model. I am disclosing that plainly because the interesting question is not whether AI was used, but where I refused to trust it. The clearest area of distrust was prices. AI-generated model prices look authoritative and are often stale, rounded, or simply invented, and in a cost optimizer a wrong price is not a cosmetic error — it is the product being wrong. So every price in the data table has to be verified against the provider's official pricing page before submission, and treated as unverified until then.

A concrete error the tests caught was in the intake parser: a regular expression meant to extract a value from one clause could match across clause boundaries and pull a number from the wrong part of the sentence. The output still looked structured and plausible, which is exactly why it was dangerous. A test with a multi-clause input exposed it, and the fix was to constrain the pattern so it cannot cross those boundaries, then add the failing input as a permanent regression case.

My working rule became: let the AI write fast, but make tests and primary sources the authority. Anything involving money, provider facts, or parsing user intent gets verified independently. Updated 27 Dec: final state reviewed honestly; remaining gaps are customer conversations and demo assets, owned openly.

## 5. How would you rate yourself, 1–10?

These are Day-1 self-ratings, deliberately modest, and I will revise them before submission once the project is finished. **Discipline: 6/10** — I started early enough to have a working draft on 23 December, but I still left verification work for the final days instead of front-loading it. **Code quality: 6/10** — the engine is modular and tested where it matters, though vanilla JavaScript without types means some safety depends on my own consistency. **Design: 5/10** — the interface aims for clarity over polish, and I know the visual layer is functional rather than refined. **Problem-solving: 7/10** — tracing the vanishing caching savings to a ranking-by-list-price mistake, and fixing it with effective post-cache cost, is the kind of debugging I handled well. **Product thinking: 6/10** — I made the right call on a deterministic engine over LLM estimates, but I have not yet validated the tool against real users' workloads.

The pattern across these scores is that my reasoning about correctness is ahead of my finishing discipline. The decisions I am proudest of — deterministic math, signed levers, schema validation with a parser fallback, and refusing to trust unverified prices — are all about not misleading the user. The gaps are in polish, validation with real inputs, and completing the boring verification passes. Updated 27 Dec: final state reviewed honestly; remaining gaps are customer conversations and demo assets, owned openly.

## Post-submission update — 28 Dec 2026
The form was submitted on 27 Dec at 23:52 IST. After that I improved the repo and I am not pretending these were in the submitted version: real screenshots/demo recording, re-checked prices, parser fixes, honest model tiers (Maverick is not frontier), strict TypeScript migration, and a real env-configured lead backend with an honest fallback. The lesson is the same one from Day 1, learned harder: finishing assets (demo, types, deployment details) should be front-loaded, not left to deadline night. Commit days stayed 4 of 5.
