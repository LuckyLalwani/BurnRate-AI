import Link from 'next/link';
import { MODEL_CATALOG, PRICING_CHECKED_ON } from '@/lib/cost-engine/pricing';
import { SiteHeader, SiteFooter } from '@/components/site-shell';

export const metadata = { title: 'Pricing · BurnRate AI' };
const dollars = (value: number) => `$${value.toLocaleString('en-US', { maximumFractionDigits: 4, minimumFractionDigits: 2 })}`;

export default function PricingPage() {
  return <main><SiteHeader /><section className="subpage-heading"><h1>Pricing, in plain sight.</h1><p className="intro">BurnRate AI is free. Explore the published model pricing used to estimate your workload costs.</p></section>
    <section className="pricing-plan"><div><h2>Cost optimizer</h2><strong className="plan-price">$0 <span>/ forever</span></strong><p>No login or payment required.</p></div><ul><li>Multi-workload cost analysis</li><li>18 models across six providers</li><li>Five optimization levers</li><li>Shareable savings reports</li></ul><Link className="hero-action" href="/calculator">Start calculating ↗</Link></section>
    <section className="pricing-catalog" aria-labelledby="catalog-heading"><h2 id="catalog-heading">Model pricing</h2><p className="muted">Standard USD per million tokens. Snapshot checked {PRICING_CHECKED_ON}. Long-context, batch and cache terms may differ; consult the provider sources.</p><div className="table-wrap"><table><thead><tr><th scope="col">Model</th><th scope="col">Provider</th><th scope="col">Input</th><th scope="col">Output</th><th scope="col">Source</th></tr></thead><tbody>{MODEL_CATALOG.map(model => <tr key={`${model.provider}:${model.modelId}`}><th scope="row">{model.name}</th><td className="provider-name">{model.provider}</td><td>{dollars(model.rates.standard.input)}</td><td>{dollars(model.rates.standard.output)}</td><td><a href={model.pricingSource}>Official pricing</a></td></tr>)}</tbody></table></div></section><SiteFooter /></main>;
}
