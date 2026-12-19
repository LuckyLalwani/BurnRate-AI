import { z } from 'zod';
import { PROVIDERS, QUALITY_REQUIREMENTS, TASK_TYPES } from '@/types/workload';
import { intakeSchema } from './llm/intake-schema';

const money = z.number().nonnegative();
const share = z.number().min(0).max(1);
const reference = z.strictObject({ provider: z.enum(PROVIDERS), modelId: z.string().min(1).max(160) });
const workloadLine = z.strictObject({
  id: z.string().min(1).max(80), model: reference, requestsPerMonth: z.int().nonnegative(),
  averageInputTokensPerRequest: money, averageOutputTokensPerRequest: money, taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS), repeatedPrefixShare: share, batchEligibleShare: share,
});
export const reportIdSchema = z.uuid();
export const purposeSchema = z.enum(['report_email', 'meterline', 'price_alert']);
export type LeadPurpose = z.infer<typeof purposeSchema>;
export const spendBands = ['Under $50', '$50–$999', '$1,000–$4,999', '$5,000–$19,999', '$20,000+'] as const;

export const leadRequestSchema = z.strictObject({
  lines: z.array(workloadLine).min(1).max(50),
  email: z.email().max(254),
  companyName: z.string().trim().min(1).max(120).optional(),
  role: z.string().trim().min(1).max(120).optional(),
  spendBand: z.enum(spendBands).optional(),
  purpose: purposeSchema,
}).superRefine(({ lines }, ctx) => {
  if (!intakeSchema.safeParse({ lines: lines.map(line => ({ ...line, inferredFields: [] })) }).success) {
    ctx.addIssue({ code: 'custom', path: ['lines'], message: 'Confirm valid workload lines before saving.' });
  }
});
export type LeadRequest = z.infer<typeof leadRequestSchema>;

const assessed = reference.extend({
  name: z.string(), qualityTier: z.enum(['frontier', 'balanced', 'economy', 'unrated']),
  qualitySource: z.url({ protocol: /^https$/ }),
});
const summary = z.strictObject({
  currentMonthlyCostUsd: money, monthlyCostBeforeCommitmentUsd: money, monthlySavingsBeforeCommitmentUsd: money,
  optimizedMonthlyCostUsd: money, monthlySavingsUsd: money, annualSavingsUsd: money,
  monthlySavingsByLeverUsd: z.strictObject({ downgrade: money, routing: money, batch: money, caching: money, committedCapacity: money }),
});
const recommendation = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('keep'), reason: z.string() }),
  z.strictObject({ kind: z.literal('downgrade'), reason: z.string(), model: assessed }),
  z.strictObject({ kind: z.literal('routing'), reason: z.string(), easyRequestModel: assessed, easyRequestShare: share }),
]);
export const publicReportSchema = z.strictObject({
  lines: z.array(workloadLine).min(1).max(50),
  estimate: summary.extend({
    assumptions: z.strictObject({
      pricingCheckedOn: z.string(), cachedRequestsPerWrite: z.number().positive(),
      easyRequestShare: share, committedCapacityDiscount: share,
    }),
    lines: z.array(summary.extend({
      id: z.string(), currentModel: assessed, currentModelMeetsQuality: z.boolean(), recommendation,
      modelOptions: z.array(assessed.extend({ listMonthlyCostUsd: money, monthlyCostBeforeCommitmentUsd: money, tradeOff: z.string() })).max(3),
    })).min(1).max(50),
  }),
});
export type PublicReport = z.infer<typeof publicReportSchema>;

export function eligiblePurpose(purpose: LeadPurpose, savings: number, providerSavings: number) {
  return purpose === 'report_email' || (purpose === 'meterline' && savings > 1000)
    || (purpose === 'price_alert' && (savings < 50 || providerSavings <= 0));
}
