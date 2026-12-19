import Link from 'next/link';
import ResultsDashboard from '@/components/results-dashboard';
import { SiteHeader, SiteFooter } from '@/components/site-shell';

export const metadata = { title: 'Results · BurnRate by Meterline' };

export default function ResultsPage() {
  return <main><SiteHeader /><section className="subpage-heading dashboard-heading"><div><h1>Your cost analysis</h1><p className="intro">Compare your current spend, model recommendations and optimization opportunities.</p></div><Link className="hero-secondary" href="/calculator">← Back to calculator</Link></section><div className="results-dashboard-frame"><ResultsDashboard /></div><SiteFooter /></main>;
}
