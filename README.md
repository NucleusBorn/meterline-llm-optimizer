# Meterline — LLM Cost Optimizer

A free, no-login web app that shows a team what its LLM workload should cost: describe the workload in plain English or fill the form, get an instant current-vs-optimised breakdown, then optionally save/share the report. Built for Meterline as a useful tool and lead-generation asset.

**Live URL:** TODO after deploy (Vercel/Netlify/Cloudflare Pages). Local: see Quick start.

## Screenshots / demo
TODO: add 3+ screenshots (intake, results, share view) and 60–90s demo video link before submission.

## Quick start
```bash
npm test          # 14 tests, node:test, no dependencies
npm start         # http://localhost:3000
```
Deploy: any static host for `index.html`/`app.js`/`styles.css`/`src/`, plus `server.js` (or port `api/handlers.js` to serverless functions) for `/api/intake` and `/api/lead`.
Env vars (server only, never commit): `LLM_API_KEY` (optional; without it intake uses the deterministic parser), `RESEND_API_KEY` (optional; transactional report email), `PORT`.

## Decisions (5 trade-offs)
1. **Vanilla JS, no framework/build step** — fastest to ship and audit in 6 days, tiny bundle for Lighthouse; cost: manual DOM rendering, no TypeScript (plain JS chosen for speed; schema validation in `src/parser.js` covers the riskiest boundary, LLM output).
2. **Deterministic cost engine, LLM only for intake** — money math must be reproducible and testable; LLM never computes prices.
3. **Sequential levers on remaining cost** — downgrade → caching → batch → routing → committed; guarantees no double-counting, at the cost of order-dependence (documented in UI).
4. **Share report encoded in URL** — zero backend needed for public reports and email/company are stripped by construction; cost: long URLs, no revocation.
5. **Parser fallback always on** — tool works with AI off / cap hit; cost: parser is less flexible than an LLM, so inferred fields are flagged for review.
