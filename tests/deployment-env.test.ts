import { expect, test, vi } from 'vitest';
import { deploymentEnv, intakeEnvSchema, serverEnvSchema } from '@/lib/env';

vi.mock('server-only', () => ({}));

test('accepts the server-only marketplace variable names and derives the production origin', () => {
  const config = deploymentEnv({
    VERCEL_PROJECT_PRODUCTION_URL: 'burnrate.example', SUPABASE_URL: 'https://db.example',
    SUPABASE_SECRET_KEY: 'test-secret', KV_REST_API_URL: 'https://redis.example', KV_REST_API_TOKEN: 'test-token',
  });
  expect(serverEnvSchema.pick({ APP_URL: true, SUPABASE_URL: true, SUPABASE_SERVICE_ROLE_KEY: true }).parse(config))
    .toEqual({ APP_URL: 'https://burnrate.example', SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'test-secret' });
  expect(intakeEnvSchema.parse(config)).toMatchObject({
    UPSTASH_REDIS_REST_URL: 'https://redis.example', UPSTASH_REDIS_REST_TOKEN: 'test-token',
  });
});

test('explicit deployment values take precedence over marketplace aliases', () => {
  expect(deploymentEnv({
    APP_URL: 'https://custom.example', VERCEL_PROJECT_PRODUCTION_URL: 'default.example',
    SUPABASE_SERVICE_ROLE_KEY: 'explicit-role', SUPABASE_SECRET_KEY: 'alias-role',
    UPSTASH_REDIS_REST_URL: 'https://explicit.example', KV_REST_API_URL: 'https://alias.example',
    UPSTASH_REDIS_REST_TOKEN: 'explicit-token', KV_REST_API_TOKEN: 'alias-token',
  })).toMatchObject({
    APP_URL: 'https://custom.example', SUPABASE_SERVICE_ROLE_KEY: 'explicit-role',
    UPSTASH_REDIS_REST_URL: 'https://explicit.example', UPSTASH_REDIS_REST_TOKEN: 'explicit-token',
  });
});
