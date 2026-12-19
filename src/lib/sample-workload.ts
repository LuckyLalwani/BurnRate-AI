import type { WorkloadLine } from '@/types/workload';

export const sampleWorkload: WorkloadLine = {
  id: 'sample', model: { provider: 'openai', modelId: 'gpt-6.3-astra' },
  requestsPerMonth: 125_000, averageInputTokensPerRequest: 1000, averageOutputTokensPerRequest: 200,
  taskType: 'rag-qa', qualityRequirement: 'must-stay-frontier', repeatedPrefixShare: .2, batchEligibleShare: .5,
};
