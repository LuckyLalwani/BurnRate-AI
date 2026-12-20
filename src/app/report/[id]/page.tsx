import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { cache } from 'react';
import ResultsBreakdown from '@/components/results-breakdown';
import { usd } from '@/components/savings-chart';
import { getReport } from '@/lib/report-storage';
import { reportUrl } from '@/lib/report-url';
import { SiteHeader, SiteFooter } from '@/components/site-shell';
import { PRICING_CHECKED_ON } from '@/lib/cost-engine/pricing';

export const dynamic = 'force-dynamic';
const readReport = cache(getReport);
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await readReport(id);
  if (!report) return { title: 'Report unavailable · BurnRate by Meterline' };
  const url = reportUrl(id);
  const image = new URL('/api/og?id=' + id, url).toString();
  const title = usd(report.estimate.annualSavingsUsd) + ' estimated annual LLM savings · BurnRate by Meterline';
  const description = 'Explore the model recommendations and savings breakdown.';
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] } };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const report = await readReport(id);
  if (!report) notFound();
  return <><SiteHeader documentNavigation /><main className="shared-report-main">
    <h1>Shared savings report</h1>
    <section aria-label="Workload volumes" className="results-card">
      <h2>Workload volumes</h2>
      {report.lines.map((line, index) => <p key={line.id}>Line {index + 1} · {line.model.modelId} · {line.requestsPerMonth.toLocaleString('en-US')} requests/month · {line.averageInputTokensPerRequest.toLocaleString('en-US')} input / {line.averageOutputTokensPerRequest.toLocaleString('en-US')} output tokens per request</p>)}
    </section>
    <ResultsBreakdown documentNavigation estimate={report.estimate} workloadLines={report.estimate.assumptions.pricingCheckedOn === PRICING_CHECKED_ON ? report.lines : undefined} />
    <a className="share-link" href="/calculator">Calculate your own savings</a><SiteFooter documentNavigation />
  </main></>;
}
