import type { QualityRequirement, TaskType } from '@/types/workload';
import type { CatalogModelId } from './pricing';

export type QualityTier = 'frontier' | 'balanced' | 'economy' | 'unrated';

interface ModelAssessment {
  tiers: Record<TaskType, QualityTier>;
  source: string;
  rationale: string;
}

export const MODEL_ASSESSMENTS: Readonly<Record<CatalogModelId, ModelAssessment>> = {
  'gpt-6.3-astra': {
    tiers: {
      chat: 'frontier', 'classification-extraction': 'frontier', summarisation: 'frontier',
      'code-generation': 'frontier', 'rag-qa': 'frontier', 'agentic-multi-step': 'frontier',
    },
    source: 'https://developers.openai.com/api/docs/models/gpt-6.3-astra',
    rationale: "OpenAI positions Astra for complex coding and research and documents structured output, file search, and tool use. General-language placements use those capabilities as proxies.",
  },
  'gpt-6.2-sol': {
    tiers: {
      chat: 'balanced', 'classification-extraction': 'frontier', summarisation: 'balanced',
      'code-generation': 'balanced', 'rag-qa': 'balanced', 'agentic-multi-step': 'balanced',
    },
    source: 'https://developers.openai.com/api/docs/models/gpt-6.2-sol',
    rationale: "The general-purpose model documents structured output and tool use. Schema-constrained extraction receives the higher placement.",
  },
  'gpt-6-luna': {
    tiers: {
      chat: 'balanced', 'classification-extraction': 'balanced', summarisation: 'economy',
      'code-generation': 'economy', 'rag-qa': 'economy', 'agentic-multi-step': 'unrated',
    },
    source: 'https://developers.openai.com/api/docs/models/gpt-6-luna',
    rationale: "OpenAI targets focused, high-volume tasks. Its API supports structured inputs and tools, with a limited recommendation for multi-step work.",
  },
  'claude-fable-5-2': {
    tiers: {
      chat: 'frontier', 'classification-extraction': 'frontier', summarisation: 'frontier',
      'code-generation': 'frontier', 'rag-qa': 'frontier', 'agentic-multi-step': 'frontier',
    },
    source: 'https://platform.claude.com/docs/en/models/fable-5-2/overview',
    rationale: "Anthropic targets its highest-capability model at demanding reasoning and long-horizon agents. Long context and tool support inform the general-language placements.",
  },
  'claude-opus-5-5': {
    tiers: {
      chat: 'frontier', 'classification-extraction': 'frontier', summarisation: 'frontier',
      'code-generation': 'frontier', 'rag-qa': 'frontier', 'agentic-multi-step': 'frontier',
    },
    source: 'https://platform.claude.com/docs/en/models/opus-5-5/overview',
    rationale: "Anthropic positions Opus for extended coding and knowledge work. The long context and professional knowledge-work results inform summarisation and grounded Q&A.",
  },
  'claude-sonnet-5-5': {
    tiers: {
      chat: 'balanced', 'classification-extraction': 'frontier', summarisation: 'balanced',
      'code-generation': 'balanced', 'rag-qa': 'balanced', 'agentic-multi-step': 'balanced',
    },
    source: 'https://platform.claude.com/docs/en/models/sonnet-5-5/overview',
    rationale: "Anthropic positions Sonnet between Opus and Haiku for speed and capability. Its supported structured outputs inform the extraction placement.",
  },
  'claude-haiku-5-5': {
    tiers: {
      chat: 'economy', 'classification-extraction': 'balanced', summarisation: 'economy',
      'code-generation': 'unrated', 'rag-qa': 'economy', 'agentic-multi-step': 'unrated',
    },
    source: 'https://platform.claude.com/docs/en/models/haiku-5-5/overview',
    rationale: "Anthropic explicitly targets classification, extraction, and routing. Support for subagents informs focused routing rather than general multi-step placement.",
  },
  'gemini-4-carbon': {
    tiers: {
      chat: 'frontier', 'classification-extraction': 'frontier', summarisation: 'frontier',
      'code-generation': 'frontier', 'rag-qa': 'frontier', 'agentic-multi-step': 'frontier',
    },
    source: 'https://aistudio.google.com/docs/models/gemini-4-carbon',
    rationale: "Google targets complex software engineering, factual accuracy, and autonomous agents. Structured outputs and the long unified context inform extraction and document tasks.",
  },
  'gemini-4-hydrogen': {
    tiers: {
      chat: 'balanced', 'classification-extraction': 'balanced', summarisation: 'balanced',
      'code-generation': 'balanced', 'rag-qa': 'balanced', 'agentic-multi-step': 'balanced',
    },
    source: 'https://aistudio.google.com/docs/models/gemini-4-hydrogen',
    rationale: "Google targets everyday coding and agentic workflows and documents file search, structured outputs, and document input.",
  },
  'gemini-3.5-flash-lite': {
    tiers: {
      chat: 'economy', 'classification-extraction': 'balanced', summarisation: 'economy',
      'code-generation': 'unrated', 'rag-qa': 'economy', 'agentic-multi-step': 'unrated',
    },
    source: 'https://aistudio.google.com/docs/models/gemini-3.5-flash-lite',
    rationale: "Google targets high-volume data processing and documents structured output. Evidence supports focused extraction more directly than broad coding or orchestration.",
  },
  'mistral-large-4-0': {
    tiers: {
      chat: 'balanced', 'classification-extraction': 'balanced', summarisation: 'balanced',
      'code-generation': 'balanced', 'rag-qa': 'balanced', 'agentic-multi-step': 'balanced',
    },
    source: 'https://mistral.ai/news/mistral-large-4/',
    rationale: "Mistral reports DeepSWE, SWE-Atlas-QnA, and Terminal-Bench results. Those evaluations support balanced coding, repository Q&A, and agent workloads.",
  },
  'mistral-small-2603': {
    tiers: {
      chat: 'balanced', 'classification-extraction': 'balanced', summarisation: 'balanced',
      'code-generation': 'balanced', 'rag-qa': 'balanced', 'agentic-multi-step': 'economy',
    },
    source: 'https://docs.mistral.ai/models/mistral-small-4-0-26-03',
    rationale: "The hybrid model combines instruction, reasoning, and Devstral capabilities. Structured output and document Q&A support the corresponding placements.",
  },
  'ministral-3b-2512': {
    tiers: {
      chat: 'economy', 'classification-extraction': 'economy', summarisation: 'economy',
      'code-generation': 'unrated', 'rag-qa': 'economy', 'agentic-multi-step': 'unrated',
    },
    source: 'https://docs.mistral.ai/models/ministral-3-3b-25-12',
    rationale: "Mistral documents structured outputs and document Q&A for a small edge model. The economy placements assume short, bounded requests.",
  },
  'deepseek-v4-pro': {
    tiers: {
      chat: 'balanced', 'classification-extraction': 'balanced', summarisation: 'balanced',
      'code-generation': 'frontier', 'rag-qa': 'balanced', 'agentic-multi-step': 'balanced',
    },
    source: 'https://api-docs.deepseek.com/news/news260813/',
    rationale: "DeepSeek’s results support the coding placement and describe reasoning and tool use. Broader chat and document tiers are lower-confidence judgments.",
  },
  'deepseek-flash': {
    tiers: {
      chat: 'balanced', 'classification-extraction': 'balanced', summarisation: 'balanced',
      'code-generation': 'balanced', 'rag-qa': 'balanced', 'agentic-multi-step': 'balanced',
    },
    source: 'https://api-docs.deepseek.com/news/news261214/',
    rationale: "DeepSeek reports coding-agent and long-horizon tool-use improvements for this version. Balanced document and structured-task placements use adjacent capabilities as proxies.",
  },
  'moonshotai/Kimi-K3.1-Pro': {
    tiers: {
      chat: 'frontier', 'classification-extraction': 'balanced', summarisation: 'balanced',
      'code-generation': 'frontier', 'rag-qa': 'balanced', 'agentic-multi-step': 'frontier',
    },
    source: 'https://www.together.ai/models/kimi-k3-1-pro',
    rationale: "Together documents chat, deep reasoning, and tool-driven software workflows. Document and structured-task tiers use capability evidence with limited independent comparison.",
  },
  'deepseek-ai/DeepSeek-V4.1-Flash-1017': {
    tiers: {
      chat: 'balanced', 'classification-extraction': 'balanced', summarisation: 'balanced',
      'code-generation': 'balanced', 'rag-qa': 'balanced', 'agentic-multi-step': 'balanced',
    },
    source: 'https://www.together.ai/models/deepseek-v4-1-flash-1017',
    rationale: "Together reports Terminal-Bench and demonstrates SQL tool calls. Those results support balanced coding and agents, with chat and document placements inferred.",
  },
  'Qwen/Qwen3.5-9B': {
    tiers: {
      chat: 'economy', 'classification-extraction': 'economy', summarisation: 'economy',
      'code-generation': 'economy', 'rag-qa': 'economy', 'agentic-multi-step': 'unrated',
    },
    source: 'https://www.together.ai/models/qwen3-5-9b',
    rationale: "Together documents multilingual chat and tool calling for this 9B model. Economy placements assume a constrained task and exclude multi-step orchestration.",
  },
};

const qualityRank: Record<QualityTier, number> = {
  unrated: 0,
  economy: 1,
  balanced: 2,
  frontier: 3,
};

const minimumRank: Record<QualityRequirement, number> = {
  'cheapest-that-works': qualityRank.economy,
  'good-enough-is-fine': qualityRank.balanced,
  'must-stay-frontier': qualityRank.frontier,
};

export function meetsQuality(tier: QualityTier, requirement: QualityRequirement): boolean {
  return qualityRank[tier] >= minimumRank[requirement];
}
