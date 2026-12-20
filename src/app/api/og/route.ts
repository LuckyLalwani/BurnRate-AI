import { ImageResponse } from '@vercel/og';
import { createElement as h } from 'react';
import { getReport } from '@/lib/report-storage';
import { usd } from '@/components/savings-chart';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id');
  try {
    const report = id ? await getReport(id) : null;
    if (!report) return new Response('Report not found', { status: 404 });
    const amount = usd(report.estimate.annualSavingsUsd);
    return new ImageResponse(h('div', { style: {
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#08090a',
      color: '#f7f7f8', width: '100%', height: '100%', padding: 64, fontSize: 36,
    } },
    h('div', { style: { color: '#d4d4d4', fontSize: 34 } }, 'BurnRate by Meterline'),
    h('div', { style: { display: 'flex', flexDirection: 'column' } },
      h('div', { style: { fontSize: 36 } }, 'Estimated annual LLM savings'),
      h('div', { style: { fontSize: amount.length > 17 ? 60 : 94, fontWeight: 700, color: '#79e6a3' } }, amount)),
    h('div', { style: { fontSize: 28 } }, 'Model choices · Caching · Batch · Routing · Commitment')),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=3600' } });
  } catch {
    return new Response('Preview unavailable', { status: 503 });
  }
}
