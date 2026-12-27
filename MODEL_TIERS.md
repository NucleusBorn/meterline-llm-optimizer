# Model Tiers

Tier 3 = frontier, 2 = good, 1 = small/cheap. A model may be recommended only if its tier ≥ max(task minimum, quality-requirement minimum).

**Tier is capability evidence, not provider marketing.** A provider's "flagship" is not automatically tier 3. This changed on 2026-12-28 after review found Llama 4 Maverick (tier 3, $0.20/$0.60) winning almost every frontier comparison — a quality-equivalence claim the evidence does not support.

| Task | Min tier | Rationale / source |
|---|---|---|
| chat | 1 | Small models handle general chat; escalate via quality setting. LMArena leaderboard: https://lmarena.ai/leaderboard |
| classification/extraction | 1 | Structured, narrow tasks; small models routinely match large ones with a schema. Provider guidance: https://platform.openai.com/docs/guides/structured-outputs |
| summarisation | 1 | Compression task, low reasoning depth. https://lmarena.ai/leaderboard |
| code generation | 2 | Multi-step correctness matters. SWE-bench: https://www.swebench.com/ |
| RAG/Q&A | 2 | Faithfulness to retrieved context needs stronger instruction following. https://lmarena.ai/leaderboard |
| agentic/multi-step | 3 | Error compounding across steps; frontier reasoning required. SWE-bench / provider agent docs: https://www.anthropic.com/engineering/building-effective-agents |

Quality requirement: "must stay frontier" → tier 3, "good enough is fine" → tier 2, "cheapest that works" → tier 1.

## Placement (checked 2026-12-28)

Tier 3 (frontier): GPT-5, Claude Opus 4.5, Gemini 3 Pro, DeepSeek V4 Pro (peak).
Tier 2 (good): GPT-5 mini, Claude Sonnet 4.5, Gemini 3 Flash, **Mistral Large 3**, Mistral Medium 3.5, DeepSeek V4.1 Flash (peak), **Llama 4 Maverick**, Llama 3.3 70B.
Tier 1 (small): GPT-5 nano, Claude Haiku 4.5, Gemini 2.5 Flash-Lite, Mistral Small 4, DeepSeek V4.1 Flash (off-peak, by price/availability), Llama 3.1 8B.

Why Maverick is tier 2, not 3: released Apr 2025 and positioned by Meta against GPT-4o / Gemini 2.0 Flash / DeepSeek V3, not the Dec 2026 frontier. Meta-reported LiveCodeBench 43.4 and GPQA Diamond 69.8; the downloadable Instruct weights score ~1327 LMArena Elo, materially below the 1417 experimental chat version Meta submitted pre-release. Sources: https://www.aiblogly.com/models/llama-4-maverick-17b-128e-instruct and https://topreviewed.ai/models/llama-4-maverick

Why Mistral Large 3 is tier 2, not 3: independent comparisons put it clearly behind GPT-5 on coding/reasoning/knowledge (e.g. coding category 35.5 vs 47.7). Source: https://noometry.com/compare/gpt-5-vs-mistral-large-3

Why DeepSeek V4 Pro stays tier 3: Dec 2026 comparisons place it within a few points of Claude Opus / GPT-5-class models on SWE-bench Verified, with harness-dependent results noted. Source: https://niteagent.com/blog/deepseek-v4-vs-gpt-55-vs-claude-4-which-model-wins-for-coding-2026/

## Confidence / quality-risk penalty

Tier is a floor for recommendations, never a guarantee of equal quality. Every recommendation carries a confidence label in the UI/report:
- **high** — no model change.
- **medium** — model change within the tier floor.
- **low** — optimised cost under 20% of current (>80% saving): savings that large usually mean a real quality trade-off, so the report says so and asks for a 100-prompt eval before switching.

Benchmarks are provider-reported or harness-dependent and not directly comparable across labs; placements are judgment calls, reviewed when models/prices are rechecked.
