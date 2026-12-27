# Pricing Sources

All prices USD per 1M tokens, checked 2026-12-28 against official pricing pages. Cache write pricing, where charged, is not modelled (stated limitation); cache read is modelled. Batch discount is the provider batch-API discount where offered, else 0.

## OpenAI
Source: https://openai.com/api/pricing/ (checked 2026-12-28)

| Model | Level | Input | Output | Cache read | Batch |
|---|---|---|---|---|---|
| GPT-5 | flagship | 1.25 | 10 | 0.125 | 50% |
| GPT-5 mini | mid | 0.25 | 2 | 0.025 | 50% |
| GPT-5 nano | small | 0.05 | 0.4 | 0.005 | 50% |

## Anthropic
Source: https://www.anthropic.com/pricing (checked 2026-12-28)

| Model | Level | Input | Output | Cache read | Batch |
|---|---|---|---|---|---|
| Claude Opus 4.5 | flagship | 5 | 25 | 0.5 | 50% |
| Claude Sonnet 4.5 | mid | 3 | 15 | 0.3 | 50% |
| Claude Haiku 4.5 | small | 1 | 5 | 0.1 | 50% |

## Google (Gemini)
Source: https://ai.google.dev/gemini-api/docs/pricing (checked 2026-12-28)

| Model | Level | Input | Output | Cache read | Batch |
|---|---|---|---|---|---|
| Gemini 3 Pro | flagship | 2 | 12 | 0.2 | 50% |
| Gemini 3 Flash | mid | 0.5 | 3 | 0.05 | 50% |
| Gemini 2.5 Flash-Lite | small | 0.1 | 0.4 | 0.01 | 50% |

## Mistral
Source: https://mistral.ai/pricing (checked 2026-12-28)

| Model | Level | Input | Output | Cache read | Batch |
|---|---|---|---|---|---|
| Mistral Large 3 | flagship | 0.5 | 1.5 | 0.05 | 50% |
| Mistral Medium 3.5 | mid | 1.5 | 7.5 | 0.15 | 50% |
| Mistral Small 4 | small | 0.15 | 0.6 | 0.015 | 50% |

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing (checked 2026-12-28)

| Model | Level | Input | Output | Cache read | Batch |
|---|---|---|---|---|---|
| DeepSeek Reasoner (R1) | flagship | 0.55 | 2.19 | 0.14 | 0% |
| DeepSeek Chat (V3) | mid | 0.27 | 1.1 | 0.07 | 0% |
| DeepSeek Chat (off-peak) | small | 0.135 | 0.55 | 0.035 | 0% |

## Groq (open-weight Llama)
Source: https://groq.com/pricing/ (checked 2026-12-28)

| Model | Level | Input | Output | Cache read | Batch |
|---|---|---|---|---|---|
| Llama 4 Maverick (Groq) | flagship | 0.24 | 0.97 | 0.24 | 50% |
| Llama 3.3 70B (Groq) | mid | 0.59 | 0.79 | 0.59 | 50% |
| Llama 3.1 8B (Groq) | small | 0.05 | 0.08 | 0.05 | 50% |
