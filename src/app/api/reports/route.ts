import { Redis } from '@upstash/redis';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import { serverEnvSchema, deploymentEnv } from '@/lib/env';
import { allowLead } from '@/lib/rate-limit';
import { eligiblePurpose, leadRequestSchema, publicReportSchema } from '@/lib/report-schema';
import { reportUrl } from '@/lib/report-url';
import { saveReport } from '@/lib/report-storage';
import { sendReportEmail } from '@/lib/email';

export const runtime = 'nodejs';
const MAX_BYTES = 64 * 1024;

function reply(body: object, status: number) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  try {
    const config = serverEnvSchema.pick({
      APP_URL: true, UPSTASH_REDIS_REST_URL: true, UPSTASH_REDIS_REST_TOKEN: true,
      LEAD_RATE_LIMIT_MAX_REQUESTS: true, LEAD_RATE_LIMIT_WINDOW_SECONDS: true,
    }).parse(deploymentEnv());
    const redis = new Redis({ url: config.UPSTASH_REDIS_REST_URL, token: config.UPSTASH_REDIS_REST_TOKEN,
      retry: false, signal: () => AbortSignal.timeout(3000), enableAutoPipelining: false });
    if (!await allowLead(redis, request.headers, config.LEAD_RATE_LIMIT_MAX_REQUESTS, config.LEAD_RATE_LIMIT_WINDOW_SECONDS)) {
      return reply({ message: 'Too many save requests. Try again later.' }, 429);
    }
    if (Number(request.headers.get('content-length')) > MAX_BYTES) return reply({ message: 'Report is too large.' }, 413);
    const reader = request.body?.getReader();
    if (!reader) return reply({ message: 'Invalid report.' }, 400);
    let raw: unknown;
    try {
      const chunks: Uint8Array[] = [];
      let bytes = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_BYTES) {
          void reader.cancel().catch(() => {});
          return reply({ message: 'Report is too large.' }, 413);
        }
        chunks.push(value);
      }
      raw = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
    } catch {
      return reply({ message: 'Invalid report.' }, 400);
    } finally {
      reader.releaseLock();
    }
    const parsed = leadRequestSchema.safeParse(raw);
    if (!parsed.success) return reply({ message: 'Check your contact details and confirmed workload lines (maximum 50).' }, 400);
    const lead = parsed.data;
    // The public IDs are generated here, so client-supplied IDs cannot carry private text.
    const lines = lead.lines.map((line, index) => ({ ...line, id: String(index + 1) }));
    const estimate = calculateWorkload({ lines });
    if (!eligiblePurpose(lead.purpose, estimate.monthlySavingsUsd, estimate.monthlySavingsBeforeCommitmentUsd)) {
      return reply({ message: 'This signup option is unavailable for your estimate.' }, 400);
    }
    const report = publicReportSchema.parse({ lines, estimate });
    const id = await saveReport(report, lead);
    const url = reportUrl(id);
    let emailSent = false;
    try {
      await sendReportEmail(lead.email, url, id);
      emailSent = true;
    } catch {
      // The committed report URL remains usable when delivery fails.
    }
    return reply({ id, url, emailSent }, 201);
  } catch {
    return reply({ message: 'Report saving is unavailable. Your workload draft is still available.' }, 503);
  }
}
