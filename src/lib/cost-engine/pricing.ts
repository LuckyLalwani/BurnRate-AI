import type { ModelReference, ModelTier, WorkloadLine } from '@/types/workload';

export const PRICING_CHECKED_ON = '2026-12-21';

export interface TokenRates {
  /** USD per million billable tokens. */
  input: number;
  output: number;
  cache?: {
    write: number;
    read: number;
    minimumPrefixTokens: number;
    initialColdRequests: number;
  };
}

interface ProcessingRates {
  standard: TokenRates;
  batch?: TokenRates;
}

interface ModelPricing extends ModelReference {
  name: string;
  modelTier: ModelTier;
  pricingSource: string;
  maxContextTokens?: number;
  maxInputTokens?: number;
  maxOutputTokens?: number;
  rates: ProcessingRates;
  longContext?: { aboveInputTokens: number; rates: ProcessingRates };
}

const openAI = 'https://developers.openai.com/api/docs/pricing';
const anthropic = 'https://platform.claude.com/docs/en/about-claude/pricing';
const gemini = 'https://aistudio.google.com/docs/pricing';
const deepSeek = 'https://api-docs.deepseek.com/quick_start/pricing/';

function cached(
  input: number,
  output: number,
  read: number,
  write = input,
  minimumPrefixTokens = 1024,
  initialColdRequests = 1,
): TokenRates {
  return { input, output, cache: { read, write, minimumPrefixTokens, initialColdRequests } };
}

function half({ input, output }: TokenRates): TokenRates {
  return { input: input / 2, output: output / 2 };
}

function openAIRates(input: number, output: number, read: number): ProcessingRates {
  return {
    standard: cached(input, output, read, input * 1.25),
    batch: cached(input / 2, output / 2, read / 2, input * 0.625),
  };
}

function claudeRates(input: number, output: number, read: number): ProcessingRates {
  return {
    standard: cached(input, output, read, input * 1.25, 512),
    // For asynchronous batches, use the provider's recommended one-hour write.
    batch: cached(input / 2, output / 2, read / 2, input, 512),
  };
}

function gemini4Rates(input: number, output: number, read: number): ProcessingRates {
  return {
    standard: cached(input, output, read, input, 4096),
    batch: cached(input / 2, output / 2, read / 2, input / 2, 4096),
  };
}

function deepSeekRates(input: number, output: number, read: number): ProcessingRates {
  // Common-prefix detection can populate the cache after two distinct requests.
  return { standard: cached(input, output, read, input, 1024, 2) };
}

const openAILimits = { maxInputTokens: 922_000, maxContextTokens: 1_050_000, maxOutputTokens: 128_000 };
const claudeLimits = { maxContextTokens: 1_000_000, maxOutputTokens: 128_000 };
const gemini4Limits = { maxContextTokens: 1_048_576, maxOutputTokens: 65_536 };
const deepSeekLimits = { maxContextTokens: 1_000_000, maxOutputTokens: 384_000 };
const mistralLargeStandard = cached(0.7, 2.1, 0.07);
const mistralSmallStandard = { input: 0.15, output: 0.6 };
const ministralStandard = { input: 0.1, output: 0.1 };
const flashLiteStandard = { input: 0.3, output: 2.5 };

// Paid text-token prices. A missing cache or batch rate yields no savings for that mode.
const catalog = [
  {
    provider: 'openai', modelId: 'gpt-6.3-astra', name: 'GPT-6.3 Astra', modelTier: 'flagship',
    pricingSource: openAI, ...openAILimits,
    rates: openAIRates(8, 40, 0.4),
    longContext: { aboveInputTokens: 272_000, rates: openAIRates(16, 60, 0.8) },
  },
  {
    provider: 'openai', modelId: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', modelTier: 'mid-tier',
    pricingSource: openAI, ...openAILimits,
    rates: openAIRates(2, 10, 0.1),
    longContext: { aboveInputTokens: 272_000, rates: openAIRates(4, 15, 0.2) },
  },
  {
    provider: 'openai', modelId: 'gpt-6-luna', name: 'GPT-6 Luna', modelTier: 'smallest',
    pricingSource: openAI, maxContextTokens: 1_050_000, maxOutputTokens: 128_000,
    rates: openAIRates(0.1, 0.5, 0.01),
    longContext: { aboveInputTokens: 272_000, rates: openAIRates(0.2, 0.75, 0.02) },
  },
  {
    provider: 'anthropic', modelId: 'claude-fable-5-2', name: 'Claude Fable 5.2', modelTier: 'flagship',
    pricingSource: anthropic, ...claudeLimits, rates: claudeRates(8, 40, 0.2),
  },
  {
    provider: 'anthropic', modelId: 'claude-opus-5-5', name: 'Claude Opus 5.5', modelTier: 'flagship',
    pricingSource: anthropic, ...claudeLimits, rates: claudeRates(4, 20, 0.2),
  },
  {
    provider: 'anthropic', modelId: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', modelTier: 'mid-tier',
    pricingSource: anthropic, ...claudeLimits, rates: claudeRates(2, 10, 0.1),
  },
  {
    provider: 'anthropic', modelId: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', modelTier: 'smallest',
    pricingSource: anthropic, ...claudeLimits,
    rates: claudeRates(0.1, 0.5, 0.01),
    longContext: { aboveInputTokens: 100_000, rates: claudeRates(0.5, 2.5, 0.05) },
  },
  {
    provider: 'google', modelId: 'gemini-4-carbon', name: 'Gemini 4 Carbon', modelTier: 'flagship',
    pricingSource: `${gemini}#gemini-4-carbon`, ...gemini4Limits, rates: gemini4Rates(4, 20, 0.2),
  },
  {
    provider: 'google', modelId: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', modelTier: 'mid-tier',
    pricingSource: `${gemini}#gemini-4-hydrogen`, ...gemini4Limits, rates: gemini4Rates(1.5, 7.5, 0.075),
  },
  {
    provider: 'google', modelId: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', modelTier: 'smallest',
    pricingSource: `${gemini}#gemini-3.5-flash-lite`, maxInputTokens: 1_048_576, maxOutputTokens: 65_536,
    rates: { standard: flashLiteStandard, batch: half(flashLiteStandard) },
  },
  {
    provider: 'mistral', modelId: 'mistral-large-4-0', name: 'Mistral Large 4', modelTier: 'flagship',
    pricingSource: 'https://docs.mistral.ai/models/mistral-large-4-0', maxContextTokens: 1_000_000,
    rates: { standard: mistralLargeStandard, batch: half(mistralLargeStandard) },
  },
  {
    provider: 'mistral', modelId: 'mistral-small-2603', name: 'Mistral Small 4', modelTier: 'mid-tier',
    pricingSource: 'https://docs.mistral.ai/models/mistral-small-4-0-26-03', maxContextTokens: 256_000,
    rates: { standard: mistralSmallStandard, batch: half(mistralSmallStandard) },
  },
  {
    provider: 'mistral', modelId: 'ministral-3b-2512', name: 'Ministral 3 (3B)', modelTier: 'smallest',
    pricingSource: 'https://docs.mistral.ai/models/ministral-3-3b-25-12', maxContextTokens: 256_000,
    rates: { standard: ministralStandard, batch: half(ministralStandard) },
  },
  {
    provider: 'deepseek', modelId: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro 0813', modelTier: 'flagship',
    pricingSource: deepSeek, ...deepSeekLimits, rates: deepSeekRates(1.32, 3.96, 0.044),
  },
  {
    provider: 'deepseek', modelId: 'deepseek-flash', name: 'DeepSeek V4.1 Flash 1214', modelTier: 'smallest',
    pricingSource: deepSeek, ...deepSeekLimits, rates: deepSeekRates(0.3, 1.2, 0.006),
  },
  {
    provider: 'together', modelId: 'moonshotai/Kimi-K3.1-Pro', name: 'Kimi K3.1 Pro', modelTier: 'flagship',
    pricingSource: 'https://www.together.ai/models/kimi-k3-1-pro', maxContextTokens: 1_000_000,
    rates: { standard: cached(2, 10, 0.2) },
  },
  {
    provider: 'together', modelId: 'deepseek-ai/DeepSeek-V4.1-Flash-1017',
    name: 'DeepSeek V4.1 Flash 1017', modelTier: 'mid-tier',
    pricingSource: 'https://www.together.ai/models/deepseek-v4-1-flash-1017', maxContextTokens: 1_000_000,
    rates: { standard: cached(0.3, 1.2, 0.006) },
  },
  {
    provider: 'together', modelId: 'Qwen/Qwen3.5-9B', name: 'Qwen3.5 9B', modelTier: 'smallest',
    pricingSource: 'https://www.together.ai/models/qwen3-5-9b', maxContextTokens: 262_144,
    rates: { standard: { input: 0.17, output: 0.25 } },
  },
] as const satisfies readonly ModelPricing[];

export type CatalogModelId = (typeof catalog)[number]['modelId'];
export type CatalogModel = ModelPricing & { modelId: CatalogModelId };
export const MODEL_CATALOG: readonly CatalogModel[] = catalog;

export function fitsModel(line: WorkloadLine, model: CatalogModel): boolean {
  const { averageInputTokensPerRequest: input, averageOutputTokensPerRequest: output } = line;
  return input <= (model.maxInputTokens ?? Infinity)
    && output <= (model.maxOutputTokens ?? Infinity)
    && input + output <= (model.maxContextTokens ?? Infinity);
}

export function findModel({ provider, modelId }: ModelReference): CatalogModel | undefined {
  return MODEL_CATALOG.find((model) => model.provider === provider && model.modelId === modelId);
}

export function getRates(model: CatalogModel, inputTokens: number): ProcessingRates {
  return model.longContext && inputTokens > model.longContext.aboveInputTokens
    ? model.longContext.rates
    : model.rates;
}
