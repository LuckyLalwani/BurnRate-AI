# Pricing Sources

Snapshot revised 2026-12-21 from the original 2026-12-16 catalogue. The provider pricing tables and batch terms were reviewed at submission. These are paid text-token rates in USD. For automatic caches without a separate write charge, “write” is the uncached input rate. The cost engine holds token volumes fixed across candidates and excludes tools, free credits, regional premiums, and non-token charges outside the supported rates.

## Anthropic

- claude-fable-5-2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Prompt caching: write $10 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch prompt caching: write $8 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21

- claude-opus-5-5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Prompt caching: write $5 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch prompt caching: write $4 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21

- claude-sonnet-5-5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Prompt caching: write $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch prompt caching: write $2 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21

- claude-haiku-5-5 (up to 100,000 input tokens): input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch: input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch prompt caching: write $0.10 / read $0.005 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21

- claude-haiku-5-5 (above 100,000 input tokens): input $0.50 / output $2.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Prompt caching: write $0.625 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch: input $0.25 / output $1.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Batch prompt caching: write $0.50 / read $0.025 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21

Standard cache writes use the five-minute rate. Batch cache writes use the one-hour rate, with the published 50% batch discount applied to writes and reads. Haiku's prompt-length threshold applies to the complete request. [Prompt caching and batch interaction](https://platform.claude.com/docs/en/build-with-claude/prompt-caching#pricing)

## OpenAI

- gpt-6.3-astra (short): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Prompt caching: write $10 / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch: input $4 / output $20 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch prompt caching: write $5 / read $0.20 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21

- gpt-6.3-astra (long): input $16 / output $60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Prompt caching: write $20 / read $0.80 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch: input $8 / output $30 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch prompt caching: write $10 / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21

- gpt-6.2-sol (short): input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Prompt caching: write $2.50 / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21

- gpt-6.2-sol (long): input $4 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Prompt caching: write $5 / read $0.20 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch: input $2 / output $7.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch prompt caching: write $2.50 / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21

- gpt-6-luna (short): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch: input $0.05 / output $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch prompt caching: write $0.0625 / read $0.005 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21

- gpt-6-luna (long): input $0.20 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Prompt caching: write $0.25 / read $0.02 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch: input $0.10 / output $0.375 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Batch prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21

Short rates apply through 272,000 input tokens. Long rates apply to the entire request above that threshold. Cache writes use the 30-minute rate. On December 16 the central pricing table listed double short-context output rates for Long. On December 21 the central page lists 1.5× short-context output prices in both Standard and Batch, consistent with model documentation. The engine now uses the revised rates. [Pricing table](https://developers.openai.com/api/docs/pricing) · [Astra model page](https://developers.openai.com/api/docs/models/gpt-6.3-astra)

## Google (Gemini)

- gemini-4-carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-21
- Prompt caching: write $4 / read $0.20 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-21
- Batch: input $2 / output $10 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-21
- Batch prompt caching: write $2 / read $0.10 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-21

- gemini-4-hydrogen: input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-hydrogen — checked 2026-12-21
- Prompt caching: write $1.50 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-hydrogen — checked 2026-12-21
- Batch: input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-hydrogen — checked 2026-12-21
- Batch prompt caching: write $0.75 / read $0.0375 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-hydrogen — checked 2026-12-21

- gemini-3.5-flash-lite: input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite — checked 2026-12-21
- Batch: input $0.15 / output $1.25 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite — checked 2026-12-21

Gemini 4 implicit caching has no additional write or storage charge for this snapshot. A write in this table represents the ordinary input charge on the first request. Google lists a write surcharge starting January 12, 2027. Flash-Lite's published storage-priced caching depends on retention and is excluded from the estimate. [Gemini caching documentation](https://aistudio.google.com/docs/caching)

## Mistral

- mistral-large-4-0: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-21
- Prompt caching: write $0.70 / read $0.07 per 1M tokens — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-21
- Batch: input $0.35 / output $1.05 per 1M tokens — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-21

- mistral-small-2603: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/models/mistral-small-4-0-26-03 — checked 2026-12-21
- Batch: input $0.075 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-21

- ministral-3b-2512: input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/models/ministral-3-3b-25-12 — checked 2026-12-21
- Batch: input $0.05 / output $0.05 per 1M tokens — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-21

Batch prices are the published 50% reduction on eligible token rates. The engine uses the listed cached-input rate for Large 4 on standard traffic. It prices Mistral batches without a cache discount because the batch documentation provides no combined rate. [Mistral pricing](https://docs.mistral.ai/inference/pricing) · [Batch processing](https://docs.mistral.ai/inference/batch-processing)

## DeepSeek

- deepseek-v4-pro (0813, peak): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- Prompt caching: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21

- deepseek-flash (1214, peak): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- Prompt caching: write $0.30 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21

Peak is used as the reference because the workload does not specify a schedule. Writes are modeled at the cache-miss rate. The provider also publishes off-peak rates. Its legacy Flash aliases resolve to the same 1214 model, and Together independently hosts 1017. The direct API publishes only two distinct choices; a third direct-provider tier would duplicate retired aliases. [Direct pricing and model versions](https://api-docs.deepseek.com/quick_start/pricing/)

## Together

- moonshotai/Kimi-K3.1-Pro: input $2 / output $10 per 1M tokens — https://www.together.ai/models/kimi-k3-1-pro — checked 2026-12-21
- Prompt caching: write $2 / read $0.20 per 1M tokens — https://www.together.ai/models/kimi-k3-1-pro — checked 2026-12-21

- deepseek-ai/DeepSeek-V4.1-Flash-1017: input $0.30 / output $1.20 per 1M tokens — https://www.together.ai/models/deepseek-v4-1-flash-1017 — checked 2026-12-21
- Prompt caching: write $0.30 / read $0.006 per 1M tokens — https://www.together.ai/models/deepseek-v4-1-flash-1017 — checked 2026-12-21

- Qwen/Qwen3.5-9B: input $0.17 / output $0.25 per 1M tokens — https://www.together.ai/models/qwen3-5-9b — checked 2026-12-21

Cache misses are billed at regular input rates. Together's published batch discount list does not include these text models. [Together batch pricing](https://docs.together.ai/docs/inference/batch/overview#discounted-models)

## Meterline committed-capacity assumption

The assignment assumes a flat 20% off list price for committed capacity. The engine models that as an illustrative 20% reduction on the remaining token bill after provider levers. The pre-commitment total is available separately.
