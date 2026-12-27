# Meterline — LLM Cost Optimizer

A free, no-login web app that shows a team what its LLM workload should cost: describe the workload in plain English or fill the form, get an instant current-vs-optimised breakdown, then optionally save/share the report. Built for Meterline as a useful tool and lead-generation asset.

**Live URL:** https://meterline-llm-optimizer.vercel.app/

## Screenshots / demo
![Home / intake](screenshots/01-home.png)
![Sample results](screenshots/02-results.png)
![Shareable report](screenshots/03-share.png)

Demo video: [demo.mp4](demo.mp4) — real browser recording of the live sample-report flow.

## Quick start
```bash
npm ci            # dev only: typescript + @types/node (zero runtime deps)
npm run build     # tsc: .ts source -> .js next to it (committed, so hosts need no build)
npm run typecheck # strict tsc --noEmit
npm test          # build + tests, node:test
npm start         # http://localhost:3000
```
Deploy: Vercel serves the static files + `api/intake.js`/`api/lead.js` serverless functions as-is (compiled JS is committed; API TypeScript source lives in `src/api/` because Vercel treats any `api/*.ts` as a function and it conflicts with the compiled `api/*.js` of the same name — `npm run build` copies the compiled files into `api/`); or any static host plus `server.js` locally. TypeScript (`.ts`) is the source of truth — edit that, run `npm run build`, commit both.
### Backend activation (optional — simplest: 1 variable)
Nothing to set up to use the tool: results, share links and intake work with **zero keys**. Keys only add lead saving / report email.

| Want | Set in Vercel → Settings → Environment Variables | Then |
|---|---|---|
| Save leads (easiest) | `LEAD_WEBHOOK_URL` = any URL that accepts a JSON POST | Redeploy |
| Save leads in a database | `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, after running the SQL below once | Redeploy |
| Email the report | `RESEND_API_KEY` (optional `LEAD_FROM_EMAIL`) | Redeploy |

Supabase SQL (run once): `create table leads (id bigint generated always as identity primary key, email text not null, company text, role text, spend_band text, report jsonb, created_at timestamptz default now());`

Check it worked: submit the lead form on the live site — response `stored:"webhook"` or `"supabase"` (and `emailSent:true` if Resend is set).
No keys set? Nothing breaks: leads stay in memory and the API honestly returns `stored:"memory"`, `emailSent:false`. A configured store that fails returns an error, never fake success. `LLM_API_KEY` is optional too — without it, intake uses the built-in parser. Full list: `.env.example`. Never commit real keys.

## Decisions (5 trade-offs)
1. **TypeScript, no framework** — strict `tsc` over `src/` (incl. `src/api/`), `app.ts`, `server.ts`, tests; compiled JS committed so Vercel/static hosts deploy with no build step and the bundle stays tiny for Lighthouse. Originally shipped as vanilla JS for speed, migrated to TS after submission (28 Dec) without changing behaviour; runtime schema validation in `src/parser.ts` still guards the LLM boundary.
2. **Deterministic cost engine, LLM only for intake** — money math must be reproducible and testable; LLM never computes prices.
3. **Sequential levers on remaining cost** — downgrade → caching → batch → routing → committed; guarantees no double-counting, at the cost of order-dependence (documented in UI).
4. **Share report encoded in URL** — zero backend needed for public reports and email/company are stripped by construction; cost: long URLs, no revocation.
5. **Parser fallback always on** — tool works with AI off / cap hit; cost: parser is less flexible than an LLM, so inferred fields are flagged for review.
