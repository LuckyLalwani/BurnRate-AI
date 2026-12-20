import Link from 'next/link';
import { MODEL_CATALOG, PRICING_CHECKED_ON } from '@/lib/cost-engine/pricing';
import { SiteHeader, SiteFooter } from '@/components/site-shell';

const providerNames = { openai: 'OpenAI', anthropic: 'Anthropic', google: 'Google', mistral: 'Mistral', deepseek: 'DeepSeek', together: 'Together AI' };

export const metadata = { title: 'Pricing · BurnRate by Meterline' };
const dollars = (value: number) => `$${value.toLocaleString('en-US', { maximumFractionDigits: 4, minimumFractionDigits: 2 })}`;

export default function PricingPage() {
  return <><SiteHeader active="pricing" /><main><section className="subpage-heading"><h1>Know the price per token.</h1><p className="intro">The calculator is free. Compare the published model rates behind every estimate.</p></section>
    <section data-scroll-reveal className="pricing-plan"><div><h2>Cost optimizer</h2><strong className="plan-price">$0 <span>to use</span></strong><p>No login or payment required.</p></div><ul><li>Multi-workload cost analysis</li><li>18 models across six providers</li><li>Five optimization levers</li><li>Shareable savings reports</li></ul><Link className="hero-action" href="/calculator">Run the numbers ↗</Link></section>
    <section data-scroll-reveal className="pricing-catalog" aria-labelledby="catalog-heading"><h2 id="catalog-heading">Model pricing</h2><p className="muted">Standard USD per million tokens. Snapshot checked {PRICING_CHECKED_ON}. Long-context, batch and cache terms may differ; consult the provider sources.</p><div className="table-wrap" role="region" aria-label="Model pricing table" tabIndex={0}><table><thead><tr><th scope="col">Model</th><th scope="col">Provider</th><th scope="col">Input</th><th scope="col">Output</th><th scope="col">Source</th></tr></thead><tbody>{MODEL_CATALOG.map(model => <tr key={`${model.provider}:${model.modelId}`}><th scope="row">{model.name}</th><td>{providerNames[model.provider]}</td><td>{dollars(model.rates.standard.input)}</td><td>{dollars(model.rates.standard.output)}</td><td><a href={model.pricingSource}>Official pricing</a></td></tr>)}</tbody></table></div></section><SiteFooter /></main></>;
}
