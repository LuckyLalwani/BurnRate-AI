export const PROVIDERS = [
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'together',
] as const;

export type Provider = (typeof PROVIDERS)[number];
export type ModelTier = 'flagship' | 'mid-tier' | 'smallest';

export const TASK_TYPES = [
  'chat',
  'classification-extraction',
  'summarisation',
  'code-generation',
  'rag-qa',
  'agentic-multi-step',
] as const;

export const QUALITY_REQUIREMENTS = [
  'must-stay-frontier',
  'good-enough-is-fine',
  'cheapest-that-works',
] as const;

export type TaskType = (typeof TASK_TYPES)[number];
export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

export interface ModelReference {
  provider: Provider;
  modelId: string;
}

export interface WorkloadLine {
  id: string;
  model: ModelReference;
  requestsPerMonth: number;
  averageInputTokensPerRequest: number;
  averageOutputTokensPerRequest: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** Fraction of input tokens in the repeated prefix, from 0 to 1. */
  repeatedPrefixShare: number;
  /** Fraction of requests that can wait up to 24 hours, from 0 to 1. */
  batchEligibleShare: number;
}

export interface Workload {
  lines: WorkloadLine[];
}
