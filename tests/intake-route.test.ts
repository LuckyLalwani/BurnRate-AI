import RedisMock from 'ioredis-mock';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { POST } from '@/app/api/intake/route';

vi.mock('server-only', () => ({}));
const store = new RedisMock();
vi.mock('@upstash/redis', () => ({
  Redis: class {
    eval(script: string, keys: string[], args: (number | string)[]) {
      return store.eval(script, keys.length, ...keys, ...args);
    }
  },
}));

const provider = vi.fn<typeof fetch>();
const line = { id: '1', model: { provider: 'openai', modelId: 'gpt-6-luna' },
  requestsPerMonth: 20, averageInputTokensPerRequest: 100, averageOutputTokensPerRequest: 30,
  qualityRequirement: 'good-enough-is-fine', taskType: 'chat', batchEligibleShare: 0,
  repeatedPrefixShare: 0, inferredFields: ['averageOutputTokensPerRequest'] };

function post(body = '{"description":"support bot"}', ip = '192.0.2.1') {
  return POST(new Request('http://localhost/api/intake', { method: 'POST', body,
    headers: { 'x-vercel-forwarded-for': ip } }));
}

function completion(content: string) {
  return Response.json({ choices: [{ finish_reason: 'stop', message: { content } }],
    usage: { prompt_tokens: 500, completion_tokens: 120 } });
}

beforeEach(async () => {
  await store.flushall();
  provider.mockReset().mockImplementation(async () => completion(JSON.stringify({ lines: [line] })));
  vi.stubGlobal('fetch', provider);
  for (const [key, value] of Object.entries({
    VERCEL: '1', OPENAI_API_KEY: 'test-only', LLM_INTAKE_MODEL: 'gpt-6-luna', LLM_DAILY_SPEND_CAP_USD: '5',
    UPSTASH_REDIS_REST_URL: 'https://fake.invalid', UPSTASH_REDIS_REST_TOKEN: 'test-only',
    INTAKE_RATE_LIMIT_MAX_REQUESTS: '100', LLM_INPUT_MAX_CHARS: '4000', LLM_MAX_OUTPUT_TOKENS: '1200',
  })) vi.stubEnv(key, value);
});

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

test('returns validated editable lines with inferred fields and settles confirmed usage', async () => {
  expect(await (await post()).json()).toEqual({ mode: 'review', lines: [line] });
  expect(await store.hget('burnrate:intake:daily-spend:v1', 'spent')).toBe('185');
});

test('rejects empty, malformed, oversized and chunked bodies before paid calls', async () => {
  vi.stubEnv('LLM_INPUT_MAX_CHARS', '10');
  for (const body of ['{}', '{', '{"description":"  "}', 'null']) expect((await post(body)).status).toBe(400);
  expect((await post(JSON.stringify({ description: 'a'.repeat(11) }))).status).toBe(413);
  expect((await post(' '.repeat(300))).status).toBe(413);
  expect(provider).not.toHaveBeenCalled();
});

test('isolates trusted IP buckets and ignores user IP headers outside Vercel', async () => {
  vi.stubEnv('INTAKE_RATE_LIMIT_MAX_REQUESTS', '1');
  expect((await post()).status).toBe(200);
  expect((await post()).status).toBe(429);
  expect((await post(undefined, '192.0.2.2')).status).toBe(200);
  vi.stubEnv('VERCEL', '');
  expect((await post()).status).toBe(200);
  expect((await post(undefined, '192.0.2.3')).status).toBe(429);
});

test('fails closed on unsupported configuration, exhausted budget or unavailable Redis', async () => {
  vi.stubEnv('LLM_INTAKE_MODEL', 'unknown');
  expect((await post()).status).toBe(503);
  vi.stubEnv('LLM_INTAKE_MODEL', 'gpt-6-luna');
  vi.stubEnv('LLM_DAILY_SPEND_CAP_USD', '6');
  expect((await post()).status).toBe(503);
  vi.stubEnv('LLM_DAILY_SPEND_CAP_USD', '0');
  expect((await (await post()).json()).reason).toBe('daily_budget');
  vi.spyOn(store, 'eval').mockRejectedValueOnce(new Error('offline'));
  expect((await post()).status).toBe(503);
  expect(provider).not.toHaveBeenCalled();
});

test('holds reservations across concurrent provider failures until the UTC budget resets', async () => {
  provider.mockImplementation(async () => { throw new Error('network'); });
  const replies = await Promise.all(Array.from({ length: 16 }, () => post()));
  expect(provider).toHaveBeenCalledTimes(9);
  expect(replies.filter(r => r.status === 429)).toHaveLength(7);
  expect(Number(await store.hget('burnrate:intake:daily-spend:v1', 'spent'))).toBe(9 * 525900);
  await store.hincrby('burnrate:intake:daily-spend:v1', 'day', -1);
  expect((await post()).status).toBe(503);
  expect(provider).toHaveBeenCalledTimes(10);
});

test('declines invalid model output, refusal, truncation and upstream errors', async () => {
  for (const content of ['invalid json', '{"lines":[]}']) {
    provider.mockResolvedValueOnce(completion(content));
    expect((await (await post()).json()).reason).toBe('invalid_output');
  }
  for (const choice of [{ finish_reason: 'length' }, { finish_reason: 'stop', message: { refusal: 'refused' } }]) {
    provider.mockResolvedValueOnce(Response.json({ choices: [choice] }));
    expect((await (await post()).json()).reason).toBe('invalid_output');
  }
  provider.mockResolvedValueOnce(new Response(null, { status: 500 }));
  expect((await (await post()).json()).reason).toBe('unavailable');
});

test('returns manual fallback on timeout and retains the unconfirmed charge', async () => {
  vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort());
  provider.mockRejectedValueOnce(new DOMException('Timed out', 'TimeoutError'));
  expect((await (await post()).json()).reason).toBe('timeout');
  expect(Number(await store.hget('burnrate:intake:daily-spend:v1', 'spent'))).toBe(525900);
});
