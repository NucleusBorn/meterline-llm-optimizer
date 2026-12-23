# Model Tiers

Tier 3 = frontier, 2 = good, 1 = small/cheap. A model may be recommended only if its tier ≥ max(task minimum, quality-requirement minimum).

| Task | Min tier | Rationale / source |
|---|---|---|
| chat | 1 | Small models handle general chat; escalate via quality setting. LMArena leaderboard: https://lmarena.ai/leaderboard |
| classification/extraction | 1 | Structured, narrow tasks; small models routinely match large ones with a schema. Provider guidance: https://platform.openai.com/docs/guides/structured-outputs |
| summarisation | 1 | Compression task, low reasoning depth. https://lmarena.ai/leaderboard |
| code generation | 2 | Multi-step correctness matters. SWE-bench: https://www.swebench.com/ |
| RAG/Q&A | 2 | Faithfulness to retrieved context needs stronger instruction following. https://lmarena.ai/leaderboard |
| agentic/multi-step | 3 | Error compounding across steps; frontier reasoning required. SWE-bench / provider agent docs: https://www.anthropic.com/engineering/building-effective-agents |

Quality requirement: "must stay frontier" → tier 3, "good enough is fine" → tier 2, "cheapest that works" → tier 1.

Model placement: flagship = tier 3, mid = tier 2, small = tier 1 for every provider (see `src/models.js`). Judgment calls: Llama 4 Maverick on Groq is placed tier 3 as an open-weight flagship despite a low price — this is why it often wins downgrades, and users should validate on their own evals; DeepSeek Chat off-peak is tier 1 by price/availability, not capability. Tier is a floor for recommendations, never a guarantee of equal quality.
