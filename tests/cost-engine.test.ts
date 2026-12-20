import { expect, test } from 'vitest';
import { calculateWorkload, calculateWorkloadLine, type LineEstimate } from '@/lib/cost-engine/calculate';
import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { PROVIDERS, type WorkloadLine } from '@/types/workload';

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'workload',
    model: { provider: 'mistral', modelId: 'mistral-small-2603' },
    requestsPerMonth: 1000,
    averageInputTokensPerRequest: 2000,
    averageOutputTokensPerRequest: 1000,
    taskType: 'summarisation',
    qualityRequirement: 'good-enough-is-fine',
    repeatedPrefixShare: 0,
    batchEligibleShare: 0,
    ...overrides,
  };
}

function expectReconciled(estimate: LineEstimate | ReturnType<typeof calculateWorkload>) {
  const contributions = Object.values(estimate.monthlySavingsByLeverUsd);
  expect(contributions.every((amount) => amount >= 0)).toBe(true);
  expect(contributions.reduce((total, amount) => total + amount, 0))
    .toBeCloseTo(estimate.currentMonthlyCostUsd - estimate.optimizedMonthlyCostUsd, 10);
  expect(estimate.annualSavingsUsd).toBeCloseTo(estimate.monthlySavingsUsd * 12, 10);
}

test('prices both input and output at the original standard rate for the baseline', () => {
  const estimate = calculateWorkloadLine(line());

  expect(estimate.currentMonthlyCostUsd).toBeCloseTo(0.9, 10);
  expectReconciled(estimate);
});

test('filters full-model options by task and quality requirement', () => {
  const frontier = calculateWorkloadLine(line({
    model: { provider: 'anthropic', modelId: 'claude-fable-5-2' },
    taskType: 'agentic-multi-step',
    qualityRequirement: 'must-stay-frontier',
  }));
  const extraction = calculateWorkloadLine(line({ taskType: 'classification-extraction' }));
  const summarisation = calculateWorkloadLine(line());

  expect(frontier.modelOptions).toHaveLength(3);
  expect(frontier.modelOptions.every(({ qualityTier }) => qualityTier === 'frontier')).toBe(true);
  expect(frontier.monthlySavingsByLeverUsd.routing).toBe(0);
  expect(extraction.modelOptions.some(({ modelId }) => modelId === 'claude-haiku-5-5')).toBe(true);
  expect(summarisation.modelOptions.some(({ modelId }) => modelId === 'claude-haiku-5-5')).toBe(false);
});

test('applies compatible batch and cache rates only after pricing the replacement model', () => {
  const estimate = calculateWorkloadLine(line({
    model: { provider: 'anthropic', modelId: 'claude-fable-5-2' },
    taskType: 'classification-extraction',
    repeatedPrefixShare: 0.4,
    batchEligibleShare: 0.4,
  }));
  const savings = estimate.monthlySavingsByLeverUsd;

  expect(estimate.recommendation).toMatchObject({ kind: 'downgrade', model: { modelId: 'claude-haiku-5-5' } });
  expect(estimate.currentMonthlyCostUsd).toBeCloseTo(56, 10);
  expect(savings.downgrade).toBeCloseTo(55.3, 10);
  expect(savings.routing).toBe(0);
  expect(savings.batch).toBeCloseTo(0.14, 10);
  // The 800-token prefix has independent writes on both channels, with one-hour writes in batch.
  expect(savings.caching).toBeCloseTo(0.04904, 10);
  expect(estimate.monthlyCostBeforeCommitmentUsd).toBeCloseTo(0.51096, 10);
  expect(savings.committedCapacity).toBeCloseTo(0.102192, 10);
  expectReconciled(estimate);
});

test('prices only the eligible share at batch rates', () => {
  const estimate = calculateWorkloadLine(line({
    taskType: 'code-generation',
    qualityRequirement: 'must-stay-frontier',
    batchEligibleShare: 0.25,
  }));

  expect(estimate.recommendation.kind).toBe('keep');
  expect(estimate.monthlySavingsByLeverUsd.batch).toBeCloseTo(0.1125, 10);
  expect(estimate.monthlyCostBeforeCommitmentUsd).toBeCloseTo(0.7875, 10);
  expectReconciled(estimate);
});

test('caches only standard traffic when batch has no verified cache rate', () => {
  const estimate = calculateWorkloadLine(line({
    model: { provider: 'mistral', modelId: 'mistral-large-4-0' },
    taskType: 'code-generation',
    qualityRequirement: 'must-stay-frontier',
    repeatedPrefixShare: 0.75,
    batchEligibleShare: 0.5,
  }));

  expect(estimate.currentMonthlyCostUsd).toBeCloseTo(3.5, 10);
  expect(estimate.monthlySavingsByLeverUsd.batch).toBeCloseTo(0.875, 10);
  expect(estimate.monthlySavingsByLeverUsd.caching).toBeCloseTo(0.42525, 10);
  expect(estimate.monthlyCostBeforeCommitmentUsd).toBeCloseTo(2.19975, 10);
  expectReconciled(estimate);
});

test('keeps traffic on standard when its warm-cache price beats the batch list price', () => {
  const estimate = calculateWorkloadLine(line({
    model: { provider: 'mistral', modelId: 'mistral-large-4-0' },
    taskType: 'code-generation',
    qualityRequirement: 'must-stay-frontier',
    averageOutputTokensPerRequest: 0,
    repeatedPrefixShare: 1,
    batchEligibleShare: 1,
  }));

  expect(estimate.monthlySavingsByLeverUsd.batch).toBe(0);
  expect(estimate.monthlySavingsByLeverUsd.caching).toBeCloseTo(1.134, 10);
  expect(estimate.monthlyCostBeforeCommitmentUsd).toBeCloseTo(0.266, 10);
  expectReconciled(estimate);
});

test('routes only the easy share, keeps the original model on the rest, and batches each stream once', () => {
  const estimate = calculateWorkloadLine(line({ batchEligibleShare: 0.4 }));
  const savings = estimate.monthlySavingsByLeverUsd;

  expect(estimate.recommendation).toMatchObject({
    kind: 'routing',
    easyRequestModel: { modelId: 'ministral-3b-2512' },
    easyRequestShare: 0.3,
  });
  expect(savings.routing).toBeCloseTo(0.18, 10);
  expect(savings.downgrade).toBe(0);
  expect(savings.batch).toBeCloseTo(0.144, 10);
  expect(estimate.monthlyCostBeforeCommitmentUsd).toBeCloseTo(0.576, 10);
  expectReconciled(estimate);
});

test('counts cache writes and rejects short or single-use prefixes', () => {
  const workloadLine = line({
    model: { provider: 'openai', modelId: 'gpt-6-luna' },
    taskType: 'code-generation',
    qualityRequirement: 'must-stay-frontier',
    repeatedPrefixShare: 0.75,
  });
  const cached = calculateWorkloadLine(workloadLine);
  const short = calculateWorkloadLine({ ...workloadLine, repeatedPrefixShare: 0.5 });
  const once = calculateWorkloadLine({ ...workloadLine, requestsPerMonth: 1 });

  expect(cached.monthlySavingsByLeverUsd.caching).toBeCloseTo(0.11775, 10);
  expect(short.monthlySavingsByLeverUsd.caching).toBe(0);
  expect(once.monthlySavingsByLeverUsd.caching).toBe(0);
  expectReconciled(cached);
});

test('charges two cold requests before taking a direct DeepSeek common-prefix discount', () => {
  const workloadLine = line({
    model: { provider: 'deepseek', modelId: 'deepseek-flash' },
    taskType: 'code-generation',
    qualityRequirement: 'must-stay-frontier',
    repeatedPrefixShare: 1,
  });
  const twoRequests = calculateWorkloadLine({ ...workloadLine, requestsPerMonth: 2 });
  const threeRequests = calculateWorkloadLine({ ...workloadLine, requestsPerMonth: 3 });

  expect(twoRequests.monthlySavingsByLeverUsd.caching).toBe(0);
  expect(threeRequests.monthlySavingsByLeverUsd.caching).toBeCloseTo(0.000588, 10);
  expectReconciled(threeRequests);
});

test('applies commitment once to the remaining bill and reports pre-commitment savings separately', () => {
  const estimate = calculateWorkloadLine(line({
    taskType: 'code-generation',
    qualityRequirement: 'must-stay-frontier',
    batchEligibleShare: 1,
  }));

  expect(estimate.monthlyCostBeforeCommitmentUsd).toBeCloseTo(0.45, 10);
  expect(estimate.monthlySavingsBeforeCommitmentUsd).toBeCloseTo(0.45, 10);
  expect(estimate.monthlySavingsByLeverUsd.committedCapacity).toBeCloseTo(0.09, 10);
  expect(estimate.optimizedMonthlyCostUsd).toBeCloseTo(0.36, 10);
  expect(estimate.monthlySavingsUsd).toBeCloseTo(0.54, 10);
  expectReconciled(estimate);
});

test('uses the long-context rate for the entire request only above the published threshold', () => {
  const workloadLine = line({ model: { provider: 'openai', modelId: 'gpt-6.3-astra' }, requestsPerMonth: 1 });
  const atThreshold = calculateWorkloadLine({ ...workloadLine, averageInputTokensPerRequest: 272_000 });
  const overThreshold = calculateWorkloadLine({ ...workloadLine, averageInputTokensPerRequest: 272_001 });
  const longHaiku = calculateWorkloadLine(line({
    model: { provider: 'anthropic', modelId: 'claude-haiku-5-5' },
    requestsPerMonth: 1,
    averageInputTokensPerRequest: 100_001,
  }));

  expect(atThreshold.currentMonthlyCostUsd).toBeCloseTo(2.216, 10);
  expect(overThreshold.currentMonthlyCostUsd).toBeCloseTo(4.412016, 10);
  expect(longHaiku.currentMonthlyCostUsd).toBeCloseTo(0.0525005, 10);
});

test('excludes replacements that cannot fit the workload context', () => {
  const estimate = calculateWorkloadLine(line({
    model: { provider: 'deepseek', modelId: 'deepseek-v4-pro' },
    averageInputTokensPerRequest: 270_000,
    qualityRequirement: 'cheapest-that-works',
  }));

  const options = estimate.modelOptions.map(({ modelId }) => modelId);
  expect(options).not.toContain('ministral-3b-2512');
  expect(options).not.toContain('mistral-small-2603');
  expect(options).not.toContain('Qwen/Qwen3.5-9B');
});

test('reconciles multiple lines and leaves an empty or zero-volume workload at zero', () => {
  const first = line({ id: 'one', batchEligibleShare: 0.4 });
  const second = line({
    id: 'two',
    model: { provider: 'google', modelId: 'gemini-4-carbon' },
    qualityRequirement: 'must-stay-frontier',
    batchEligibleShare: 0.8,
  });
  const zero = line({ id: 'three', requestsPerMonth: 0 });
  const workload = { lines: [first, second, zero] };
  const estimate = calculateWorkload(workload);

  expect(estimate).toEqual(calculateWorkload(workload));
  expect(estimate.lines.map(({ id }) => id)).toEqual(['one', 'two', 'three']);
  expect(estimate.lines[2].currentMonthlyCostUsd).toBe(0);
  expect(estimate.lines[2].monthlySavingsUsd).toBe(0);
  expect(estimate.monthlySavingsUsd)
    .toBeCloseTo(estimate.lines[0].monthlySavingsUsd + estimate.lines[1].monthlySavingsUsd, 10);
  expect(calculateWorkload({ lines: [] }).optimizedMonthlyCostUsd).toBe(0);
  expectReconciled(estimate);
});

test('catalogue has six billing providers and never treats hosted rates as direct-provider rates', () => {
  expect(new Set(MODEL_CATALOG.map(({ provider }) => provider))).toEqual(new Set(PROVIDERS));
  expect(PROVIDERS).toHaveLength(6);

  const hosted = { provider: 'together', modelId: 'deepseek-ai/DeepSeek-V4.1-Flash-1017' } as const;
  expect(calculateWorkloadLine(line({ model: hosted })).currentMonthlyCostUsd).toBeCloseTo(1.8, 10);
  expect(() => calculateWorkloadLine(line({ model: { ...hosted, provider: 'deepseek' } })))
    .toThrow(/unsupported provider and model/);
});

test('rejects malformed numeric inputs and contexts the current model cannot serve', () => {
  expect(() => calculateWorkloadLine(line({ requestsPerMonth: 1.5 }))).toThrow(/request count/);
  expect(() => calculateWorkloadLine(line({ averageInputTokensPerRequest: Infinity }))).toThrow(/token counts/);
  expect(() => calculateWorkloadLine(line({ repeatedPrefixShare: 1.2 }))).toThrow(/prefix and batch shares/);
  expect(() => calculateWorkloadLine(line({ averageInputTokensPerRequest: 256_000 }))).toThrow(/token limits/);
});
