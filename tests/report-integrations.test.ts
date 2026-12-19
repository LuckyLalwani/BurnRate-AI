import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { getReport, saveReport } from '@/lib/supabase';
import { sendReportEmail } from '@/lib/email';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import { publicReportSchema } from '@/lib/report-schema';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), select: vi.fn(), eq: vi.fn(), maybeSingle: vi.fn(), send: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ rpc: mocks.rpc, from: mocks.from }) }));
vi.mock('resend', () => ({ Resend: class { emails = { send: mocks.send }; } }));
const id = '8cae57f3-0e78-4c5c-84fc-bf197ff30766';
const line = { id: '1', model: { provider: 'mistral' as const, modelId: 'mistral-small-2603' },
  requestsPerMonth: 1000, averageInputTokensPerRequest: 2000, averageOutputTokensPerRequest: 1000,
  taskType: 'summarisation' as const, qualityRequirement: 'good-enough-is-fine' as const,
  repeatedPrefixShare: 0, batchEligibleShare: 0 };
const report = publicReportSchema.parse({ lines: [line], estimate: calculateWorkload({ lines: [line] }) });

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://test.invalid');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test');
  vi.stubEnv('RESEND_API_KEY', 'test');
  vi.stubEnv('RESEND_FROM_EMAIL', 'reports@example.com');
  mocks.rpc.mockReset().mockResolvedValue({ data: id, error: null });
  mocks.from.mockReset().mockReturnValue({ select: mocks.select });
  mocks.select.mockReset().mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockReset().mockReturnValue({ maybeSingle: mocks.maybeSingle });
  mocks.maybeSingle.mockReset().mockResolvedValue({ data: { schema_version: 1, public_payload: report }, error: null });
  mocks.send.mockReset().mockResolvedValue({ data: { id: 'mail' }, error: null });
});
afterEach(() => vi.unstubAllEnvs());

test('storage adapter uses the single transactional RPC and reads only public columns by UUID', async () => {
  expect(await saveReport(report, { lines: [line], email: 'lead@example.com', purpose: 'price_alert' })).toBe(id);
  expect(mocks.rpc).toHaveBeenCalledWith('save_report_with_lead', {
    payload: report, lead_email: 'lead@example.com', lead_company: null, lead_role: null,
    lead_spend: null, lead_purpose: 'price_alert',
  });
  expect(await getReport('invalid')).toBeNull();
  expect(mocks.from).not.toHaveBeenCalled();
  expect(await getReport(id)).toEqual(report);
  expect(mocks.from).toHaveBeenCalledWith('reports');
  expect(mocks.select).toHaveBeenCalledWith('schema_version, public_payload');
  expect(mocks.eq).toHaveBeenCalledWith('id', id);
  mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null });
  expect(await getReport(id)).toBeNull();
  mocks.maybeSingle.mockResolvedValueOnce({ data: { schema_version: 1, public_payload: { ...report, email: 'private' } }, error: null });
  await expect(getReport(id)).rejects.toThrow();
});

test('Resend adapter uses a transaction-specific idempotency key and reports provider errors', async () => {
  const url = 'https://burnrate.example/report/' + id;
  await sendReportEmail('lead@example.com', url, id);
  expect(mocks.send).toHaveBeenCalledWith(expect.objectContaining({ to: 'lead@example.com', text: expect.stringContaining(url) }),
    { idempotencyKey: 'report/' + id });
  mocks.send.mockResolvedValueOnce({ error: { message: 'rejected' } });
  await expect(sendReportEmail('lead@example.com', url, id)).rejects.toThrow('Report email failed');
});
