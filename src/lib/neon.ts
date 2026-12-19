import 'server-only';
import { neon } from '@neondatabase/serverless';
import { z } from 'zod';
import { publicReportSchema, reportIdSchema, type PublicReport, type LeadRequest } from './report-schema';

const databaseUrl = z.url({ protocol: /^postgres(ql)?$/ });

function sql() {
  return neon(databaseUrl.parse(process.env.DATABASE_URL), { fetchOptions: { signal: AbortSignal.timeout(10_000) } });
}

export async function saveNeonReport(report: PublicReport, lead: LeadRequest) {
  const rows = await sql().query(
    'select public.save_report_with_lead($1::jsonb, $2, $3, $4, $5, $6) as id',
    [JSON.stringify(report), lead.email, lead.companyName ?? null, lead.role ?? null, lead.spendBand ?? null, lead.purpose],
  );
  return reportIdSchema.parse(rows[0]?.id);
}

export async function getNeonReport(id: string): Promise<PublicReport | null> {
  if (!reportIdSchema.safeParse(id).success) return null;
  const rows = await sql().query('select schema_version, public_payload from public.reports where id = $1::uuid', [id]);
  const row = rows[0];
  if (!row || row.schema_version !== 1) return null;
  return publicReportSchema.parse(row.public_payload);
}
