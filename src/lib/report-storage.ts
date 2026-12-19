import 'server-only';
import { saveReport as saveSupabaseReport, getReport as getSupabaseReport } from './supabase';
import { saveNeonReport, getNeonReport } from './neon';
import type { LeadRequest, PublicReport } from './report-schema';

export function saveReport(report: PublicReport, lead: LeadRequest) {
  return process.env.DATABASE_URL ? saveNeonReport(report, lead) : saveSupabaseReport(report, lead);
}

export function getReport(id: string) {
  return process.env.DATABASE_URL ? getNeonReport(id) : getSupabaseReport(id);
}
