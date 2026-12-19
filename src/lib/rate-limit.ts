import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import type { Redis } from '@upstash/redis';

const fixedWindow = `
local n = redis.call('INCR', KEYS[1])
if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return n
`;

async function allow(redis: Redis, headers: Headers, limit: number, seconds: number, scope: string) {
  // On other hosts share a bucket until the deployment has a trusted ingress.
  const ip = process.env.VERCEL === '1' ? headers.get('x-vercel-forwarded-for')?.trim() : undefined;
  const bucket = ip && isIP(ip) ? createHash('sha256').update(ip).digest('hex') : 'shared';
  const count = await redis.eval<number[], number>(fixedWindow, ['burnrate:' + scope + ':ip:' + bucket], [seconds]);
  return Number.isSafeInteger(count) && count >= 1 && count <= limit;
}

export function allowIntake(redis: Redis, headers: Headers, limit: number, seconds: number) {
  return allow(redis, headers, limit, seconds, 'intake');
}

export function allowLead(redis: Redis, headers: Headers, limit: number, seconds: number) {
  return allow(redis, headers, limit, seconds, 'lead');
}
