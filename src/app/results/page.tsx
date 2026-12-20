import ResultsDashboard from '@/components/results-dashboard';
import { SiteHeader, SiteFooter } from '@/components/site-shell';
import ResultsActions from '@/components/results-actions';

export const metadata = { title: 'Results · BurnRate by Meterline' };

export default function ResultsPage() {
  return <><SiteHeader /><main className="results-main"><section className="subpage-heading dashboard-heading"><ResultsActions /><div><h1>Your budget, a clearer picture.</h1><p className="intro">Explore your options, understand the trade-offs and make every token count.</p></div></section><div className="results-dashboard-frame"><ResultsDashboard /></div><SiteFooter /></main></>;
}
