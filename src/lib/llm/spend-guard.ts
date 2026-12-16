import { randomUUID } from 'node:crypto';
import type { Redis } from '@upstash/redis';
import { findModel, getRates } from '@/lib/cost-engine/pricing';

export const INTAKE_MODEL = 'gpt-6-luna';
const ledger = 'burnrate:intake:daily-spend:v1';
const reserveScript = `
local day = math.floor(tonumber(redis.call('TIME')[1]) / 86400)
local previous = tonumber(redis.call('HGET', KEYS[1], 'day'))
if previous and previous > day then return 0 end
if previous ~= day then
  redis.call('DEL', KEYS[1])
  redis.call('HSET', KEYS[1], 'day', day)
end
local used = tonumber(redis.call('HGET', KEYS[1], 'spent') or '0')
local amount = tonumber(ARGV[2])
if used + amount > tonumber(ARGV[1]) then return 0 end
redis.call('HINCRBY', KEYS[1], 'spent', amount)
redis.call('HSET', KEYS[1], ARGV[3], amount)
return 1
`;
const settleScript = `
local held = tonumber(redis.call('HGET', KEYS[1], ARGV[1]))
if held and tonumber(ARGV[2]) <= held then
  redis.call('HINCRBY', KEYS[1], 'spent', tonumber(ARGV[2]) - held)
  redis.call('HDEL', KEYS[1], ARGV[1])
end
return 1
`;

// USD per million tokens is also microdollars per token. Allow for the
// longest cache-write tariff (2.5x input), including provider framing.
function upperCharge(input: number, output: number) {
  const model = findModel({ provider: 'openai', modelId: INTAKE_MODEL })!;
  const rates = getRates(model, input).standard;
  return Math.ceil(input * rates.input * 2.5 + output * rates.output);
}

export async function reserveSpend(redis: Redis, capUsd: number, maxOutput: number) {
  const model = findModel({ provider: 'openai', modelId: INTAKE_MODEL })!;
  const maxInput = model.maxContextTokens!;
  const held = upperCharge(maxInput, maxOutput);
  const id = randomUUID();
  const cap = Math.floor(Math.min(5, capUsd) * 1_000_000);
  const admitted = await redis.eval<(string | number)[], number>(reserveScript, [ledger], [cap, held, id]);
  if (admitted !== 1) return null;
  return async (input: number, output: number) => {
    if (!Number.isSafeInteger(input) || input < 0 || input > maxInput ||
        !Number.isSafeInteger(output) || output < 0 || output > maxOutput) return;
    await redis.eval(settleScript, [ledger], [id, upperCharge(input, output)]);
  };
}
