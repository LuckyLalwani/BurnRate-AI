import { z } from 'zod';
import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { intakeSchema, reviewFields, type IntakeWorkload } from '@/lib/llm/intake-schema';
import { PROVIDERS, QUALITY_REQUIREMENTS, TASK_TYPES } from '@/types/workload';
import type { WorkloadLine } from '@/types/workload';
import { storageKey, getSessionDraft, setSessionDraft } from './workload-storage-key';

export const numberFields = {
  requestsPerMonth: 'Requests per month',
  averageInputTokensPerRequest: 'Average input tokens per request',
  averageOutputTokensPerRequest: 'Average output tokens per request',
  repeatedPrefixShare: 'Repeated input share (0–1)',
  batchEligibleShare: 'Requests that can wait 24 hours (0–1)',
} as const;

const draftSchema = z.object({
  id: z.string().uuid(), provider: z.enum(PROVIDERS), modelId: z.string(),
  taskType: z.enum(TASK_TYPES), qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  requestsPerMonth: z.string(), averageInputTokensPerRequest: z.string(), averageOutputTokensPerRequest: z.string(),
  repeatedPrefixShare: z.string(), batchEligibleShare: z.string(),
  inferredFields: z.array(z.enum(reviewFields)), confirmed: z.boolean(),
});

export type Draft = z.infer<typeof draftSchema>;
export { storageKey } from './workload-storage-key';
export const savedLines = z.array(draftSchema).refine(lines => new Set(lines.map(l => l.id)).size === lines.length);

export function newLine(): Draft {
  const { provider, modelId } = MODEL_CATALOG[0];
  return { id: crypto.randomUUID(), provider, modelId, taskType: 'chat', qualityRequirement: 'good-enough-is-fine',
    requestsPerMonth: '', averageInputTokensPerRequest: '', averageOutputTokensPerRequest: '',
    repeatedPrefixShare: '0', batchEligibleShare: '0', inferredFields: [], confirmed: false };
}

export function fromIntake(line: IntakeWorkload['lines'][number]): Draft {
  return { ...newLine(), ...line.model, taskType: line.taskType, qualityRequirement: line.qualityRequirement,
    requestsPerMonth: String(line.requestsPerMonth), averageInputTokensPerRequest: String(line.averageInputTokensPerRequest),
    averageOutputTokensPerRequest: String(line.averageOutputTokensPerRequest), repeatedPrefixShare: String(line.repeatedPrefixShare),
    batchEligibleShare: String(line.batchEligibleShare), inferredFields: line.inferredFields };
}

export function validateDraft(draft: Draft) {
  const numbers = Object.fromEntries(Object.entries(numberFields).map(([key]) => {
    const value = draft[key as keyof typeof numberFields].trim();
    return [key, value === '' ? NaN : Number(value)];
  }));
  return intakeSchema.safeParse({ lines: [{ ...numbers, id: draft.id,
    model: { provider: draft.provider, modelId: draft.modelId }, taskType: draft.taskType,
    qualityRequirement: draft.qualityRequirement, inferredFields: draft.inferredFields }] });
}

export function persistDraft(lines: Draft[]) {
  setSessionDraft(lines);
  localStorage.setItem(storageKey, JSON.stringify(lines));
  setSessionDraft(undefined);
}

export function restoreDraft() {
  try {
    const raw = localStorage.getItem(storageKey);
    const lines = getSessionDraft() ?? (raw ? savedLines.parse(JSON.parse(raw)) : []);
    return { lines: lines.map(line => line.confirmed && (!validateDraft(line).success || line.inferredFields.length > 0)
      ? { ...line, confirmed: false } : line), warning: '' };
  } catch {
    return { lines: getSessionDraft() ?? [], warning: 'The saved draft could not be loaded.' };
  }
}

export function confirmedWorkload(lines: Draft[]): WorkloadLine[] | null {
  if (!lines.length) return null;
  const confirmed: WorkloadLine[] = [];
  for (const line of lines) {
    if (!line.confirmed || line.inferredFields.length) return null;
    const result = validateDraft(line);
    if (!result.success) return null;
    const { inferredFields, ...workloadLine } = result.data.lines[0];
    if (inferredFields.length) return null;
    confirmed.push(workloadLine);
  }
  return confirmed;
}
