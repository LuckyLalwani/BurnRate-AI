import { readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const required = [
  '.env.example',
  '.github/workflows/ci.yml',
  '.gitignore',
  'AGENTS.md',
  'ARCHITECTURE.md',
  'BUILD_LOG.md',
  'CUSTOMER_CONVERSATIONS.md',
  'DECISIONS.md',
  'GTM.md',
  'LANDING_COPY.md',
  'MEMORIES.md',
  'METRICS.md',
  'MODEL_TIERS.md',
  'PRICING_SOURCES.md',
  'PROMPTS.md',
  'README.md',
  'RETRO.md',
  'TESTS.md',
  'UNIT_ECONOMICS.md',
  'WORKFLOW.md',
  'eslint.config.mjs',
  'package-lock.json',
  'package.json',
  'postcss.config.mjs',
  'references/README.md',
  'references/tooling.md',
  'scripts/check-structure.mjs',
  'src/app/api/intake/route.ts',
  'src/app/api/og/route.ts',
  'src/app/api/reports/route.ts',
  'src/app/globals.css',
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/app/report/[id]/page.tsx',
  'src/components/intake-box.tsx',
  'src/components/lead-capture-modal.tsx',
  'src/components/meterline-cta.tsx',
  'src/components/price-alert-signup.tsx',
  'src/components/results-breakdown.tsx',
  'src/components/savings-chart.tsx',
  'src/components/workload-line-editor.tsx',
  'src/lib/cost-engine/calculate.ts',
  'src/lib/cost-engine/pricing.ts',
  'src/lib/cost-engine/tiers.ts',
  'src/lib/email.ts',
  'src/lib/env.ts',
  'src/lib/llm/fallback.ts',
  'src/lib/llm/intake-prompt.ts',
  'src/lib/llm/intake-schema.ts',
  'src/lib/llm/spend-guard.ts',
  'src/lib/rate-limit.ts',
  'src/lib/supabase.ts',
  'src/types/workload.ts',
  'supabase/schema.sql',
  'tests/cost-engine.test.ts',
  'tests/intake-schema.test.ts',
  'tsconfig.json',
  'vitest.config.ts',
];

function hasExactPath(relativePath) {
  let directory = root;
  for (const part of relativePath.split('/')) {
    if (!readdirSync(directory).includes(part)) return false;
    directory = join(directory, part);
  }
  return statSync(directory).isFile();
}

const missing = required.filter((path) => !hasExactPath(path));
if (missing.length) {
  console.error('Missing required files or incorrect casing:', missing.join(', '));
  process.exitCode = 1;
} else {
  console.log(`Verified ${required.length} required paths.`);
}
