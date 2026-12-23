# Prompts

## Intake prompt (only mandatory LLM use)
System: "You convert a description of an LLM workload into JSON. Reply with JSON only, matching this schema exactly. Never invent a model that is not in the catalogue. If a value is not stated, use the default and list the field name in inferred."

User template:
```
Catalogue model ids: {{MODEL_IDS}}
Defaults: requests=100000, inputTokens=2000, outputTokens=500, task=chat, quality=good, shares=0.
Schema: {"lines":[{"modelId":string,"requests":number,"inputTokens":number,"outputTokens":number,
"task":"chat|classification|summarisation|code|rag|agentic","quality":"frontier|good|cheapest",
"repeatedPrefixShare":0..1,"delayableShare":0..1,"easyShare":0..1}],"inferred":[string]}
Description: {{USER_TEXT_MAX_2000_CHARS}}
```
Output is validated by `validateWorkload` in `src/parser.js`; invalid/timeout/no-key → deterministic parser fallback with a user-visible notice. Extracted fields are shown for review/editing before calculation, inferred fields flagged.

Rationale: JSON-only + closed catalogue prevents hallucinated models/prices; defaults + inferred list keep uncertainty visible instead of silent.

Failed attempts: (1) Free-text extraction without a schema produced percentages as 60 instead of 0.6 — fixed by explicit 0..1 in schema plus validator range checks. (2) Letting the LLM also estimate cost produced inconsistent arithmetic — removed; cost is deterministic code only. TODO: log real prompt iterations with breaking inputs during the build week and update RETRO.md.
