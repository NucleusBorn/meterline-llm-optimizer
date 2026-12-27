# Architecture

```mermaid
flowchart LR
  U[Visitor] --> UI[index.html + app.js]
  UI -->|plain English| API[/api/intake/]
  API -->|LLM_API_KEY set| LLM[LLM structured JSON]
  API -->|no key / failure / invalid| P[Deterministic parser]
  LLM --> V[validateWorkload schema]
  V -->|invalid| P
  UI --> E[src/engine.js deterministic cost engine]
  E --> R[Results + lever chart]
  R --> S[Share URL: base64url report, no email/company]
  R -->|after results only| L[/api/lead/]
  L --> DB[(Lead store: Supabase `leads` table or webhook (env-configured); in-memory fallback, labelled as such)]
  L --> EM[Resend/Postmark/SES report email]
```

Data flow: text → structured workload lines (reviewed/edited by user, inferred fields flagged) → engine reprices each line → levers applied sequentially to remaining cost → results, share link, optional lead capture.

Stack rationale: TypeScript (strict) + HTML/CSS + Node stdlib server, zero runtime dependencies (typescript/@types/node are dev-only) = no supply-chain risk, instant cold start, easy Lighthouse scores, and the same `src/` modules run in browser and tests. Compiled JS is committed next to the `.ts` source so serverless/static hosts need no build step. Lead storage/email are real but env-configured (Supabase PostgREST or webhook; Resend for report email) so no secrets live in the repo; unconfigured deployments fall back to in-memory storage and say so in the API response. The LLM boundary is runtime-validated as well as typed.

Bounding LLM cost/latency: 2,000-char input cap, per-IP rate limit (20/min), hard $5/day spend cap in `src/api/handlers.ts` (compiled to `api/handlers.js`) (`llmBudgetOk`), parser fallback on timeout/invalid JSON/cap-hit so the tool never breaks. A visitor cannot run up more than the daily cap; at cap, intake silently degrades to the parser with a notice.

At 10,000 reports/day: move lead store to Postgres (Neon/Supabase) with indexed email, put intake behind a queue + cache identical descriptions, store share reports server-side with short IDs + OG image generation, add CDN caching for static assets, and per-IP + per-email rate limits in the edge layer. Engine stays pure functions, so it scales horizontally unchanged.
