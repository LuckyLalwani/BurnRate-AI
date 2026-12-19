import { z } from 'zod';
import { findModel, fitsModel } from '@/lib/cost-engine/pricing';
import { PROVIDERS, QUALITY_REQUIREMENTS, TASK_TYPES, type WorkloadLine } from '@/types/workload';

type ReviewField = Exclude<keyof WorkloadLine, 'id' | 'model'> | 'model.provider' | 'model.modelId';

export const reviewFields = [
  'model.provider', 'model.modelId', 'requestsPerMonth', 'averageInputTokensPerRequest',
  'averageOutputTokensPerRequest', 'taskType', 'qualityRequirement', 'repeatedPrefixShare',
  'batchEligibleShare',
] as const satisfies readonly ReviewField[];

const share = z.number().min(0).max(1);
const averageTokens = z.number().nonnegative().max(Number.MAX_SAFE_INTEGER);

const lineSchema = z.strictObject({
  id: z.string().trim().min(1),
  model: z.strictObject({ provider: z.enum(PROVIDERS), modelId: z.string().min(1) }),
  requestsPerMonth: z.int().nonnegative(),
  averageInputTokensPerRequest: averageTokens,
  averageOutputTokensPerRequest: averageTokens,
  taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixShare: share,
  batchEligibleShare: share,
  inferredFields: z.array(z.enum(reviewFields)).refine(
    (fields) => new Set(fields).size === fields.length,
    'Each inferred field must appear only once.',
  ),
}).superRefine((line, ctx) => {
  const model = findModel(line.model);
  if (!model) {
    ctx.addIssue({ code: 'custom', path: ['model', 'modelId'], message: 'Unknown model for this provider.' });
  } else if (!fitsModel(line, model)) {
    ctx.addIssue({ code: 'custom', path: ['model'], message: 'Average token counts exceed model limits.' });
  }
});

export const intakeSchema = z.strictObject({
  lines: z.array(lineSchema).min(1),
}).superRefine(({ lines }, ctx) => {
  const ids = new Set<string>();
  lines.forEach((line, index) => {
    if (ids.has(line.id)) {
      ctx.addIssue({ code: 'custom', path: ['lines', index, 'id'], message: 'Line IDs must be unique.' });
    }
    ids.add(line.id);
  });
});

export type IntakeWorkload = z.infer<typeof intakeSchema>;
