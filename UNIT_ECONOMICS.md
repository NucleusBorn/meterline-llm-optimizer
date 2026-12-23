# Meterline LLM Cost Optimizer — Unit Economics

*By HARSHIT RAJ, B.Tech CSE student at KIIT. Meterline is fictional for this Credex assignment. Every number below is a stated assumption to validate, not observed data; there are no customers yet.*

## What a converted customer is worth

Assumptions: a converted customer routes an optimised workload with a $10,000/month list-price value through Meterline on a 12-month committed-capacity contract. Meterline buys that capacity at 20% off list ($8,000) and sells it at 10% off list ($9,000), so the customer saves $1,000/month and Meterline keeps $1,000/month gross margin before support, payment, and overhead costs.

- Gross profit per customer: $1,000 × 12 = **$12,000/year**.
- I count ARR as this gross-margin revenue, **not** the $108,000/year of pass-through token spend. Counting pass-through would make $1M ARR trivial and meaningless.
- At 85–90% annual retention, expected lifetime gross profit is roughly $24,000–$36,000 (2–3 years). Note the value is based on the *optimised* spend: downgrade, caching, batch, and routing savings shrink the base Meterline earns margin on, which is the honest tension in this model.

## Conversion needed: report → call → paying

Target funnel, to be tested:

| Stage | Assumed rate |
|---|---|
| Completed report → email capture | 25% |
| Email capture → qualified ($1k+/mo spend, work email) | 40% |
| Qualified → booked call | 20% |
| Call → paying customer | 25% |

Overall: 0.25 × 0.40 × 0.20 × 0.25 = **0.5% of completed reports become paying customers** — 200 reports per customer. If qualification or call-booking doubles, overall conversion reaches 1% and required report volume halves. This funnel, not traffic alone, is the business.

## CAC by channel (estimates, fully loaded with time)

Valuing founder/sales time at $75/hour loaded, plus tools:

- **Community / Show HN / X:** ~20 hours/month = $1,500; at 40 qualified reports and the funnel above, roughly **$750–$1,500 per paying customer**.
- **SEO comparison-calculator pages:** ~30 hours to build, then ~5 hours/month upkeep; CAC falls toward **$200–$500** once pages rank, but ranking is slow and unproven.
- **Newsletter pitches / partner teardowns:** mostly time, no paid placement; **$500–$1,000** if a placement lands, infinite if none do.
- **Personalised outbound reports:** ~30 minutes per researched prospect; at a 5% report-to-call rate, roughly **$1,500–$3,000** per customer.
- **Meterline checkout/renewal embed:** near-zero marginal acquisition cost; mainly sales time on calls, roughly **$300–$600**.

Against $1,000/month gross profit, even a $3,000 CAC pays back in 3 months. A sane ceiling is a 6-month payback, i.e. CAC ≤ $6,000. So CAC is not the binding constraint — qualified volume and margin durability are.

## What must be true for $1M ARR in 18 months

Math: $1,000,000 ÷ $12,000 gross profit per customer-year = **84 active customers** at month 18. Allowing for churn during the ramp, Meterline needs about **94 gross conversions** in 18 months, roughly 5 per month on average and 8+ per month by the final quarter.

At 0.5% report-to-paying conversion, that requires 94 ÷ 0.005 = **18,800 completed reports** over 18 months (about 1,045/month average, growing from near zero, so later months need 1,500+). At 1% conversion, 9,400 reports suffice. Sales load is manageable: 94 paying customers at a 25% call close rate means 376 calls, about 21/month — one founder or AE.

Therefore, all of these must hold:

1. **Volume:** SEO, community, and the checkout embed scale to 1,000+ completed reports/month without paid spend, or paid CAC stays under $6,000.
2. **Qualification:** at least 10% of reports come from teams spending $1,000+/month (25% capture × 40% qualified); hobbyist traffic does not count.
3. **Margin:** providers keep offering ~20% committed-capacity discounts and competitors do not compress Meterline's 10-point spread.
4. **Ticket size:** average routed spend really is near $10,000/month; at $3,000/month, gross profit falls to $3,600/year and $1M ARR needs 278 customers — a different company.
5. **Retention:** 85%+ annual retention, meaning the savings survive model-price changes and customers renew instead of going direct.

If any one fails by half, $1M ARR in 18 months fails with it. The earliest proof points are qualified-report rate and call close rate, which is why they are tracked from week 1.
