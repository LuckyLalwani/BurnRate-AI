import RedisMock from 'ioredis-mock';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { POST } from '@/app/api/reports/route';
import { GET } from '@/app/api/og/route';
import ReportPage, { generateMetadata } from '@/app/report/[id]/page';
import { renderToStaticMarkup } from 'react-dom/server';
import { calculateWorkload } from '@/lib/cost-engine/calculate';

const mocks = vi.hoisted(() => ({ save: vi.fn(), email: vi.fn(), read: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase', () => ({ saveReport: mocks.save, getReport: mocks.read }));
vi.mock('@/lib/email', () => ({ sendReportEmail: mocks.email }));
const store = new RedisMock();
vi.mock('@upstash/redis', () => ({ Redis: class {
  eval(script: string, keys: string[], args: (string | number)[]) { return store.eval(script, keys.length, ...keys, ...args); }
} }));
const id = '8cae57f3-0e78-4c5c-84fc-bf197ff30766';
const line = { id: 'private-client-id', model: { provider: 'mistral' as const, modelId: 'mistral-small-2603' },
  requestsPerMonth: 1000, averageInputTokensPerRequest: 2000, averageOutputTokensPerRequest: 1000,
  taskType: 'summarisation' as const, qualityRequirement: 'good-enough-is-fine' as const,
  repeatedPrefixShare: 0, batchEligibleShare: 0 };
const lead = { lines: [line], email: 'person@example.com', companyName: 'Private Corp', role: 'Engineer',
  purpose: 'report_email' };
const reportLines = [{ ...line, id: '1' }];
const snapshot = { lines: reportLines, estimate: calculateWorkload({ lines: reportLines }) };
function post(body: unknown = lead, ip = '192.0.2.1') {
  return POST(new Request('http://localhost/api/reports', { method: 'POST', body: JSON.stringify(body),
    headers: { 'x-vercel-forwarded-for': ip } }));
}
beforeEach(async () => {
  await store.flushall();
  vi.stubEnv('APP_URL','https://burnrate.example');
  vi.stubEnv('UPSTASH_REDIS_REST_URL','https://mock.invalid');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN','test');
  vi.stubEnv('VERCEL','1');
  vi.stubEnv('LEAD_RATE_LIMIT_MAX_REQUESTS','5');
  mocks.save.mockReset().mockResolvedValue(id);
  mocks.email.mockReset().mockResolvedValue(undefined);
  mocks.read.mockReset().mockResolvedValue(snapshot);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

test('server recomputes a versioned public snapshot and sends private contact only to storage and email', async () => {
  const response = await post();
  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ id, url: 'https://burnrate.example/report/' + id, emailSent: true });
  expect(mocks.save).toHaveBeenCalledWith(snapshot, lead);
  const publicJson = JSON.stringify(mocks.save.mock.calls[0][0]);
  for (const secret of [lead.email, lead.companyName, lead.role, line.id]) expect(publicJson).not.toContain(secret);
  expect(mocks.email).toHaveBeenCalledWith(lead.email, 'https://burnrate.example/report/' + id, id);
});

test('rejects tampered totals, invalid workload, oversized input and inappropriate CTA', async () => {
  expect((await post({ ...lead, estimate: { monthlySavingsUsd: 99999 } })).status).toBe(400);
  expect((await post({ ...lead, lines: [{ ...line, requestsPerMonth: -1 }] })).status).toBe(400);
  expect((await post({ ...lead, purpose: 'meterline' })).status).toBe(400);
  expect((await post({ ...lead, companyName: 'x'.repeat(70_000) })).status).toBe(413);
  expect(mocks.save).not.toHaveBeenCalled();
  expect(mocks.email).not.toHaveBeenCalled();
});

test('rate limits by IP and fails closed when Redis is unavailable', async () => {
  vi.stubEnv('LEAD_RATE_LIMIT_MAX_REQUESTS','1');
  expect((await post()).status).toBe(201);
  expect((await post()).status).toBe(429);
  expect((await post(lead,'192.0.2.2')).status).toBe(201);
  vi.spyOn(store, 'eval').mockRejectedValueOnce(new Error('offline'));
  expect((await post(lead,'192.0.2.3')).status).toBe(503);
  expect(mocks.save).toHaveBeenCalledTimes(2);
});

test('storage failure sends no email and email failure retains a shareable report', async () => {
  mocks.save.mockRejectedValueOnce(new Error('offline'));
  expect((await post()).status).toBe(503);
  expect(mocks.email).not.toHaveBeenCalled();
  mocks.email.mockRejectedValueOnce(new Error('offline'));
  const response = await post();
  expect(response.status).toBe(201);
  expect(await response.json()).toMatchObject({ id, emailSent: false });
});

test('public metadata has canonical URL, OG and Twitter image with only saved public savings', async () => {
  const result = await generateMetadata({ params: Promise.resolve({ id }) });
  expect(result.openGraph).toMatchObject({ url: 'https://burnrate.example/report/' + id,
    images: [{ url: 'https://burnrate.example/api/og?id=' + id, width: 1200, height: 630 }] });
  expect(result.twitter).toMatchObject({ card: 'summary_large_image' });
  expect(JSON.stringify(result)).not.toContain(lead.email);
});

test('OG returns a real PNG for a stored report and 404 for missing reports', async () => {
  const response = await GET(new Request('https://burnrate.example/api/og?id=' + id));
  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toContain('image/png');
  const bytes = new Uint8Array(await response.arrayBuffer());
  expect(Array.from(bytes.slice(0,8))).toEqual([137,80,78,71,13,10,26,10]);
  mocks.read.mockResolvedValueOnce(null);
  expect((await GET(new Request('https://burnrate.example/api/og?id=' + id))).status).toBe(404);
});

test('public report page renders saved volumes and results without private contact information', async () => {
  const markup = renderToStaticMarkup(await ReportPage({ params: Promise.resolve({ id }) }));
  expect(markup).toContain('Shared savings report');
  expect(markup).toContain('1,000');
  expect(markup).toContain('mistral-small-2603');
  expect(markup).toContain('Annual savings');
  expect(markup).not.toContain(lead.email);
  expect(markup).not.toContain(lead.companyName);
});
