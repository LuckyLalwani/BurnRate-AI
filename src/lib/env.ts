import 'server-only';
import { z } from 'zod';

const optionalText = z.string().trim().transform((value) => value || undefined).optional();

export const serverEnvSchema = z.object({
  APP_URL: z.url({ protocol: /^https?$/ }),
  OPENAI_API_KEY: optionalText,
  LLM_INTAKE_MODEL: optionalText,
  LLM_DAILY_SPEND_CAP_USD: z.coerce.number().min(0).max(5).default(5),
  LLM_INPUT_MAX_CHARS: z.coerce.number().int().positive().max(4000).default(4000),
  LLM_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().max(1200).default(1200),
  SUPABASE_URL: z.url({ protocol: /^https?$/ }),
  SUPABASE_SERVICE_ROLE_KEY: z.string().trim().min(1),
  RESEND_API_KEY: z.string().trim().min(1),
  RESEND_FROM_EMAIL: z.email(),
  UPSTASH_REDIS_REST_URL: z.url({ protocol: /^https?$/ }),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().min(1),
  INTAKE_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(10),
  INTAKE_RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().positive().default(60),
  LEAD_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(5),
  LEAD_RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().positive().default(60),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export const intakeEnvSchema = serverEnvSchema.pick({
  OPENAI_API_KEY: true, LLM_INTAKE_MODEL: true, LLM_INPUT_MAX_CHARS: true, LLM_MAX_OUTPUT_TOKENS: true,
  LLM_DAILY_SPEND_CAP_USD: true, UPSTASH_REDIS_REST_URL: true, UPSTASH_REDIS_REST_TOKEN: true,
  INTAKE_RATE_LIMIT_MAX_REQUESTS: true, INTAKE_RATE_LIMIT_WINDOW_SECONDS: true,
});

// Marketplace integrations use their own variable names. Keep secrets server-side.
export function deploymentEnv(env: Record<string, string | undefined> = process.env) {
  return {
    ...env,
    APP_URL: env.APP_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL : undefined),
    SUPABASE_URL: env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY,
    UPSTASH_REDIS_REST_URL: env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL,
    UPSTASH_REDIS_REST_TOKEN: env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN,
  };
}

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse(deploymentEnv());
}
