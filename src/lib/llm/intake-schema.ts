import { z } from 'zod/mini';
import en from 'zod/v4/locales/en.js';
import { findModel, fitsModel } from '@/lib/cost-engine/pricing';
import { PROVIDERS, QUALITY_REQUIREMENTS, TASK_TYPES, type WorkloadLine } from '@/types/workload';

// Mini omits default locale data, so preserve the existing English validation copy.
z.config(en());

type ReviewField = Exclude<keyof WorkloadLine, 'id' | 'model'> | 'model.provider' | 'model.modelId';

export const reviewFields = [
  'model.provider', 'model.modelId', 'requestsPerMonth', 'averageInputTokensPerRequest',
  'averageOutputTokensPerRequest', 'taskType', 'qualityRequirement', 'repeatedPrefixShare',
  'batchEligibleShare',
] as const satisfies readonly ReviewField[];

const share = z.number().check(z.minimum(0), z.maximum(1));
const averageTokens = z.number().check(z.nonnegative(), z.maximum(Number.MAX_SAFE_INTEGER));

const lineSchema = z.strictObject({
  id: z.string().check(z.trim(), z.minLength(1)),
  model: z.strictObject({ provider: z.enum(PROVIDERS), modelId: z.string().check(z.minLength(1)) }),
  requestsPerMonth: z.int().check(z.nonnegative()),
  averageInputTokensPerRequest: averageTokens,
  averageOutputTokensPerRequest: averageTokens,
  taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixShare: share,
  batchEligibleShare: share,
  inferredFields: z.array(z.enum(reviewFields)).check(z.refine(
    (fields) => new Set(fields).size === fields.length,
    'Each inferred field must appear only once.',
  )),
}).check(z.superRefine((line, ctx) => {
  const model = findModel(line.model);
  if (!model) {
    ctx.addIssue({ code: 'custom', path: ['model', 'modelId'], message: 'Unknown model for this provider.' });
  } else if (!fitsModel(line, model)) {
    ctx.addIssue({ code: 'custom', path: ['model'], message: 'Average token counts exceed model limits.' });
  }
}));

export const intakeSchema = z.strictObject({
  lines: z.array(lineSchema).check(z.minLength(1)),
}).check(z.superRefine(({ lines }, ctx) => {
  const ids = new Set<string>();
  lines.forEach((line, index) => {
    if (ids.has(line.id)) {
      ctx.addIssue({ code: 'custom', path: ['lines', index, 'id'], message: 'Line IDs must be unique.' });
    }
    ids.add(line.id);
  });
}));

export type IntakeWorkload = z.infer<typeof intakeSchema>;
