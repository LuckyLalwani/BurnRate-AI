import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { serverEnvSchema, deploymentEnv } from './env';
import { publicReportSchema, reportIdSchema, type LeadRequest, type PublicReport } from './report-schema';

function client() {
  const config = serverEnvSchema.pick({ SUPABASE_URL: true, SUPABASE_SERVICE_ROLE_KEY: true }).parse(deploymentEnv());
  return createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store', signal: AbortSignal.timeout(8000) }) },
  });
}

export async function saveReport(report: PublicReport, lead: LeadRequest) {
  const { data, error } = await client().rpc('save_report_with_lead', {
    payload: report, lead_email: lead.email, lead_company: lead.companyName ?? null,
    lead_role: lead.role ?? null, lead_spend: lead.spendBand ?? null, lead_purpose: lead.purpose,
  });
  if (error) throw new Error('Report storage failed');
  return reportIdSchema.parse(data);
}

export async function getReport(id: string): Promise<PublicReport | null> {
  if (!reportIdSchema.safeParse(id).success) return null;
  const { data, error } = await client().from('reports').select('schema_version, public_payload').eq('id', id).maybeSingle();
  if (error) throw new Error('Report storage unavailable');
  if (!data || data.schema_version !== 1) return null;
  return publicReportSchema.parse(data.public_payload);
}
