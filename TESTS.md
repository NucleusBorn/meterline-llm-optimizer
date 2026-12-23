# Tests

Run: `npm test` (Node built-in test runner, no dependencies). File: `tests/engine.test.js` — 14 tests.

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
14. lead validation and per-IP rate limiter
