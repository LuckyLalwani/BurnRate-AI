import { afterEach, expect, test, vi } from 'vitest';
import { getReport, saveReport } from '@/lib/report-storage';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import { publicReportSchema } from '@/lib/report-schema';

const mocks = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@neondatabase/serverless', () => ({ neon: () => ({ query: mocks.query }) }));
const id = '8cae57f3-0e78-4c5c-84fc-bf197ff30766';
const line = { id: '1', model: { provider: 'mistral' as const, modelId: 'mistral-small-2603' },
  requestsPerMonth: 1000, averageInputTokensPerRequest: 2000, averageOutputTokensPerRequest: 1000,
  taskType: 'summarisation' as const, qualityRequirement: 'good-enough-is-fine' as const,
  repeatedPrefixShare: 0, batchEligibleShare: 0 };
const report = publicReportSchema.parse({ lines: [line], estimate: calculateWorkload({ lines: [line] }) });
afterEach(() => { vi.unstubAllEnvs(); mocks.query.mockReset(); });

test('selects Neon when DATABASE_URL is configured and uses parameterized atomic writes', async () => {
  vi.stubEnv('DATABASE_URL','postgresql://test:secret@db.example/app?sslmode=require');
  mocks.query.mockResolvedValueOnce([{ id }]);
  const email = "o'connor@example.com";
  expect(await saveReport(report, { lines: [line], email, purpose: 'report_email' })).toBe(id);
  expect(mocks.query).toHaveBeenCalledWith(
    'select public.save_report_with_lead($1::jsonb, $2, $3, $4, $5, $6) as id',
    [JSON.stringify(report), email, null, null, null, 'report_email'],
  );
});

test('Neon reads only public columns by UUID and handles missing or invalid reports', async () => {
  vi.stubEnv('DATABASE_URL','postgresql://test:secret@db.example/app?sslmode=require');
  expect(await getReport('invalid')).toBeNull();
  expect(mocks.query).not.toHaveBeenCalled();
  mocks.query.mockResolvedValueOnce([{ schema_version: 1, public_payload: report }]);
  expect(await getReport(id)).toEqual(report);
  expect(mocks.query).toHaveBeenCalledWith('select schema_version, public_payload from public.reports where id = $1::uuid', [id]);
  mocks.query.mockResolvedValueOnce([]);
  expect(await getReport(id)).toBeNull();
  mocks.query.mockResolvedValueOnce([{ schema_version: 1, public_payload: { ...report, email: 'private' } }]);
  await expect(getReport(id)).rejects.toThrow();
});
