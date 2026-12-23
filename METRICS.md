# Meterline LLM Cost Optimizer — Metrics

*By HARSHIT RAJ, KIIT CSE student. Meterline is fictional (Credex assignment); proposed metrics, not measured results.*

## North Star metric

**Qualified Savings Reports per week**: completed reports where the user gives a work email, reports $1,000+/month LLM spend, and the tool finds at least $500/month of potential savings.

Not DAU: this is an episodic, bill-shock tool. A user who runs one report, forwards it to finance, and books a call has delivered full value without ever returning daily. DAU would reward hobbyist tinkering and punish the exact behaviour — one serious report per buying team — that produces revenue. Qualified Savings Reports sits one step before a sales call, so it predicts pipeline while still being something the product team can move weekly.

## Three input metrics

1. **Report completion rate** — completed reports ÷ landing visits. Target: 13%+ in week 1, rising as intake improves. This measures whether the form (or plain-English intake) is friction or magic.
2. **Qualified capture rate** — Qualified Savings Reports ÷ completed reports. Target: 10% (25% email capture × 40% qualified). This measures audience quality: are buyers, not hobbyists, completing reports?
3. **Report-to-call rate** — booked calls ÷ Qualified Savings Reports. Target: 20%. This measures whether the savings found are large and credible enough to act on.

Together: visits × completion × qualified capture × call rate = calls, and calls × close rate = customers, matching the funnel in UNIT_ECONOMICS.md.

## Instrumentation

Privacy-respecting, aggregate-first events; no prompt content is ever collected:

- `landing_view` (referrer, UTM, device class)
- `intake_started`, `intake_parsed` (fields inferred vs. manual — accuracy signal)
- `report_completed` (spend band, savings band, top lever; bands, not exact figures, for analytics)
- `report_shared` (share-link created/opened)
- `email_captured` (work vs. personal domain, spend band)
- `call_booked`, `call_held`, `customer_converted` (from the CRM, joined by lead ID)

Review weekly as a funnel with cohort by channel, so a Show HN spike of hobbyists is visibly different from steady SEO buyers. Also track pricing-data freshness (days since last price check) as a quality guardrail, since stale prices destroy trust.

## Pivot trigger

After 500 completed reports or 4 weeks, whichever comes later, pivot if any of these hold:

- **Qualified capture rate below 3%:** the audience is wrong. Pivot distribution toward finance/engineering leadership channels and raise the spend threshold in messaging, or reposition for smaller teams with a self-serve offer.
- **Median savings found below $100/month:** the tool is not finding real money for its users. Pivot the product toward the lever that does show savings (for example, routing or caching audits on real usage data) instead of list-price arithmetic.
- **Report-to-call rate below 5% despite large savings:** trust is the blocker. Pivot the offer from "book a call" to a no-call artefact — a signed, dated savings guarantee or a self-serve committed-capacity quote.

One bad week is noise; 500 reports is a signal. The point of the trigger is deciding in advance what evidence would change our minds, before sunk cost decides for us.
