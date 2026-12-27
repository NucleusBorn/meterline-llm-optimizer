# Tests

Run: `npm test` (builds with tsc, then Node built-in test runner; zero runtime dependencies). Source: `tests/engine.test.ts` — 21 tests.

Cost engine (≥5 required):
1. catalogue: 6 providers × flagship/mid/small
2. lineCost exact arithmetic
3. downgrade picks cheaper model meeting tier
4. frontier quality blocks downgrade below tier 3
5. caching saves only on repeated prefix
6. batch saves only on delayable share
7. routing + committed apply to remainder
8. **no double counting: lever sum equals total savings** (two lines, all levers on)
9. already-efficient verdict under $50

LLM-output validation (≥2 required):
10. parser extracts workload and flags inferred (output passes validator)
11. validator rejects bad LLM output (unknown model, negative, bad task/quality)
12. intake falls back to parser on invalid LLM output; input capped at 2,000 chars

Other:
13. share payload strips email/company and round-trips
14. lead validation, in-memory fallback labelling, and per-IP rate limiter
15. lead stores via webhook and emails via Resend when configured (mocked fetch)
16. lead stores via Supabase PostgREST when configured (mocked fetch)
17. configured storage failure returns 502; email failure after store is a warning
18. parser handles assignment example: chats plus nightly tickets
19. parser: mini/nano not read as flagship, task beats model name
20. frontier never recommends Maverick/Mistral Large (tier 2, not frontier-equivalent)
21. confidence/quality-risk penalty on large savings
