import 'server-only';
import { z } from 'zod';

const optionalText = z.string().trim().transform((value) => value || undefined).optional();

export const serverEnvSchema = z.object({
  APP_URL: z.url({ protocol: /^https?$/ }),
  OPENAI_API_KEY: optionalText,
  LLM_INTAKE_MODEL: optionalText,
  LLM_DAILY_SPEND_CAP_USD: z.coerce.number().min(0).max(5).default(5),
  LLM_INPUT_MAX_CHARS: z.coerce.number().int().positive().default(4000),
  LLM_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(1200),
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

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse(process.env);
}
