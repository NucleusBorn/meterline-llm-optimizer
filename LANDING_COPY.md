# Meterline LLM Cost Optimizer — Landing Copy

*By HARSHIT RAJ, B.Tech CSE student at KIIT. Meterline is fictional for this Credex assignment.*

## Hero

**What should your LLM bill actually be?** *(7 words)*

Enter your models and volume. Get an instant breakdown of downgrade, caching, batch and routing savings — free, no login. *(19 words)*

**Primary CTA:** Calculate my savings

**Secondary CTA:** See a sample report

*Microcopy under CTA: No account. No API key. Takes about a minute.*

## How it works

1. **Describe your workload** — in plain English, or fill in the form: model, requests per month, average input and output tokens.
2. **See the levers** — what you'd save by downgrading models that exceed your quality tier, caching repeated prompt prefixes, batching work that can wait 24 hours, and routing easy requests to small models.
3. **Share the report** — send the link to whoever owns the bill. If you're saving over $1,000/month, talk to Meterline about locking it in with committed capacity.

## Social proof

> **[MOCK — placeholder only. Meterline is fictional and has no customers yet; do not publish this section until real, consented quotes replace it.]**
>
> "[Mock quote] The report found caching savings we'd missed for two quarters — in about a minute." — *Illustrative Head of Engineering, Series A AI SaaS (not a real person)*
>
> "[Mock quote] Finally, a cost calculator that shows its assumptions instead of a magic number." — *Illustrative founding engineer (not a real person)*
>
> [Mock logo bar: placeholder boxes only — no real company logos may be shown.]

## FAQ

**1. Is my data stored?**
Your workload inputs are saved only in your own browser (local storage) so you don't lose them on refresh. Nothing is sent to a server unless you choose to email yourself the report — then we store your email, optional company and role, spend band, and the report summary so we can send it. We never ask for prompts, API keys, or production data. Share links encode only models, volumes, and savings figures — never your email or company.

**2. How accurate is this?**
It's an estimate from public list prices, checked and dated on the page, using the volumes and token counts you enter. Levers are applied sequentially to the remaining cost so savings can't double-count. Real bills differ with actual token distributions, cache hit rates, retries, and negotiated discounts — treat the report as a prioritised hypothesis to verify on your own usage, not a quote.

**3. Which providers and models are covered?**
OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq-hosted open-weight models, across flagship, mid, and small tiers. If your model isn't listed, pick the closest tier — the lever breakdown still shows where money is leaking.

**4. Why is it free?**
Meterline sells committed LLM capacity at a discount to list price. If the report finds savings worth locking in, we'd like to sell you that capacity. If it finds you're already efficient, you've lost a minute and we won't chase you.

**5. Will downgrading hurt quality?**
Possibly, which is why you set a quality floor per workload line — frontier, good, or cheapest — and recommendations never go below the tier your task needs. Always validate a cheaper model on your own evals before switching production traffic.
