import { expect, test } from 'vitest';
import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { intakeSchema } from '@/lib/llm/intake-schema';
import type { Workload } from '@/types/workload';

const line = {
  id: 'chat', model: { provider: 'openai', modelId: 'gpt-6-luna' },
  requestsPerMonth: 1000, averageInputTokensPerRequest: 250.5, averageOutputTokensPerRequest: 42,
  taskType: 'chat', qualityRequirement: 'good-enough-is-fine', repeatedPrefixShare: 0, batchEligibleShare: 1,
  inferredFields: ['model.modelId', 'averageInputTokensPerRequest'],
};

test('accepts valid structured lines with inferred-field markers', () => {
  const payload = { lines: [line, { ...line, id: 'explicit', requestsPerMonth: 0, inferredFields: [] }] };
  const parsed = intakeSchema.parse(payload) satisfies Workload;
  expect(parsed).toEqual(payload);
  for (const { provider, modelId } of MODEL_CATALOG) {
    expect(intakeSchema.safeParse({ lines: [{ ...line, model: { provider, modelId } }] }).success).toBe(true);
  }
});

test('rejects malformed lines and invalid counts or shares', () => {
  for (const override of [
    { requestsPerMonth: -1 }, { requestsPerMonth: 1.5 }, { requestsPerMonth: '1000' },
    { averageInputTokensPerRequest: Infinity }, { averageOutputTokensPerRequest: -1 },
    { averageInputTokensPerRequest: 2_000_000 }, { repeatedPrefixShare: -0.1 }, { batchEligibleShare: 1.1 },
    { taskType: 'other' }, { qualityRequirement: 'unknown' }, { id: ' ' }, { unexpected: true },
    { inferredFields: undefined }, { inferredFields: ['id'] }, { inferredFields: ['taskType', 'taskType'] },
  ]) {
    expect(intakeSchema.safeParse({ lines: [{ ...line, ...override }] }).success).toBe(false);
  }
  expect(intakeSchema.safeParse({ lines: [] }).success).toBe(false);
  expect(intakeSchema.safeParse({ lines: [line, line] }).success).toBe(false);
});

test('rejects unsupported model and provider combinations', () => {
  for (const model of [
    { provider: 'openai', modelId: 'unknown' },
    { provider: 'unknown', modelId: line.model.modelId },
    { provider: 'together', modelId: line.model.modelId },
  ]) {
    expect(intakeSchema.safeParse({ lines: [{ ...line, model }] }).success).toBe(false);
  }
});
