import { Redis } from '@upstash/redis';
import { z } from 'zod';
import { intakeEnvSchema, deploymentEnv } from '@/lib/env';
import { manual } from '@/lib/llm/fallback';
import { intakePrompt } from '@/lib/llm/intake-prompt';
import { intakeSchema } from '@/lib/llm/intake-schema';
import { INTAKE_MODEL, reserveSpend } from '@/lib/llm/spend-guard';
import { allowIntake } from '@/lib/rate-limit';

export const runtime = 'nodejs';

async function readDescription(request: Request, limit: number) {
  const maxBytes = limit * 6 + 128; // Allow JSON Unicode escapes, including surrogate pairs.
  if (Number(request.headers.get('content-length')) > maxBytes) return manual('input_limit');
  const reader = request.body?.getReader();
  if (!reader) return manual('invalid_input');
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => {});
        return manual('input_limit');
      }
      chunks.push(value);
    }
    const raw = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
    const body = z.strictObject({ description: z.string() }).safeParse(JSON.parse(raw));
    if (!body.success || !body.data.description.trim()) return manual('invalid_input');
    if (body.data.description.length > limit) return manual('input_limit');
    return body.data.description.trim();
  } catch {
    return manual('invalid_input');
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const config = intakeEnvSchema.safeParse(deploymentEnv());
  if (!config.success) return manual('unavailable');
  const env = config.data;
  if (!env.OPENAI_API_KEY || env.LLM_INTAKE_MODEL !== INTAKE_MODEL) return manual('unavailable');
  try {
    const redis = new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN,
      retry: false, signal: () => AbortSignal.timeout(3000), enableAutoPipelining: false });
    if (!await allowIntake(redis, request.headers, env.INTAKE_RATE_LIMIT_MAX_REQUESTS, env.INTAKE_RATE_LIMIT_WINDOW_SECONDS)) {
      return manual('rate_limit');
    }
    const description = await readDescription(request, env.LLM_INPUT_MAX_CHARS);
    if (typeof description !== 'string') return description;
    const settle = await reserveSpend(redis, env.LLM_DAILY_SPEND_CAP_USD, env.LLM_MAX_OUTPUT_TOKENS);
    if (!settle) return manual('daily_budget');

    const signal = AbortSignal.timeout(12_000);
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST', redirect: 'error', cache: 'no-store', signal,
        headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: INTAKE_MODEL, service_tier: 'default', reasoning_effort: 'none',
          messages: [{ role: 'system', content: intakePrompt }, { role: 'user', content: description }],
          max_completion_tokens: env.LLM_MAX_OUTPUT_TOKENS, response_format: { type: 'json_object' } }),
      });
      if (!response.ok) return manual('unavailable');
      const result = await response.json();
      if (result?.usage) await settle(result.usage.prompt_tokens, result.usage.completion_tokens);
      const choice = result?.choices?.[0];
      if (choice?.finish_reason !== 'stop' || choice.message?.refusal || typeof choice.message?.content !== 'string') {
        return manual('invalid_output');
      }
      let decoded: unknown;
      try { decoded = JSON.parse(choice.message.content); } catch { return manual('invalid_output'); }
      const parsed = intakeSchema.safeParse(decoded);
      if (!parsed.success) return manual('invalid_output');
      return Response.json({ mode: 'review', lines: parsed.data.lines }, { headers: { 'Cache-Control': 'no-store' } });
    } catch {
      return manual(signal.aborted ? 'timeout' : 'unavailable');
    }
  } catch {
    return manual('unavailable');
  }
}
