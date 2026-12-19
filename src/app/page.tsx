import Link from 'next/link';
import { SiteHeader, SiteFooter } from '@/components/site-shell';
import { faq } from '@/lib/faq';
import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import { usd } from '@/components/savings-chart';

const sampleModel = MODEL_CATALOG[0];
const sample = calculateWorkload({ lines: [{ id: 'sample', model: { provider: sampleModel.provider, modelId: sampleModel.modelId }, requestsPerMonth: 125_000, averageInputTokensPerRequest: 1000, averageOutputTokensPerRequest: 200, taskType: 'rag-qa', qualityRequirement: 'must-stay-frontier', repeatedPrefixShare: .2, batchEligibleShare: .5 }] });
const reduction = sample.currentMonthlyCostUsd > 0 ? Math.round(sample.monthlySavingsBeforeCommitmentUsd / sample.currentMonthlyCostUsd * 100) : 0;
const optimizedWidth = sample.currentMonthlyCostUsd > 0 ? sample.monthlyCostBeforeCommitmentUsd / sample.currentMonthlyCostUsd * 100 : 0;
const toolkit = [
  ['Match the model to the task', 'Compare providers against the quality your workload actually requires.', 'Current model', 'Eligible alternatives'],
  ['Pay less for repeated context', 'Estimate prompt caching discounts on eligible prefixes and shared instructions.', 'Repeated prefix', 'New input'],
  ['Give non-urgent jobs time', 'Compare batch prices for requests that can be processed asynchronously.', 'Immediate', 'Batch later'],
  ['Route by complexity', 'Explore using economical models for simpler requests and stronger models for demanding tasks.', 'Simple task', 'Complex task'],
  ['Run your own numbers', 'Change request volumes, token counts and quality requirements to see the effect on cost.', 'Describe', 'Review'],
  ['Make the savings explainable', 'See each contribution to monthly and annual savings and share the underlying assumptions.', 'Compare costs', 'Share report'],
] as const;

function Hero() {
  return <section className="hero"><div className="hero-copy"><h1>Make every token earn its keep.</h1><p className="intro">Compare model prices, caching and batch strategies against your workload. See where your AI budget could go further.</p><div className="hero-actions"><Link className="hero-action" href="/calculator">Check my AI bill <span aria-hidden="true">→</span></Link><Link className="hero-secondary" href="/#toolkit">Explore the toolkit <span aria-hidden="true">↓</span></Link></div><p className="hero-reassurance">Free to use · No login · Results first</p></div>
  <div className="hero-stage"><div className="hero-details" aria-label="Illustrative sample calculated by BurnRate by Meterline"><aside className="preview-sidebar" aria-hidden="true"><strong>BurnRate by Meterline</strong><span className="selected">Overview</span><span>Workloads</span><span>Models</span><span>Assumptions</span></aside><div className="preview-body"><h2>Cost overview</h2><div className="preview-panel"><p className="preview-label">Estimated monthly savings</p><div className="preview-total">{usd(sample.monthlySavingsBeforeCommitmentUsd)} <span>/mo</span></div><p className="muted">125k monthly Q&A requests · frontier quality · before commitment</p><div className="preview-chart"><div className="preview-row"><span>Current spend</span><strong>{usd(sample.currentMonthlyCostUsd)}</strong></div><div className="preview-track"><div className="preview-fill current" /></div><div className="preview-row"><span>Optimized estimate</span><strong>{usd(sample.monthlyCostBeforeCommitmentUsd)}</strong></div><div className="preview-track"><div className="preview-fill optimized" style={{ width: `${optimizedWidth}%` }} /></div></div><div className="preview-bottom"><span>Model choice · Caching · Batch · Routing</span><strong>−{reduction}%</strong></div></div></div></div><p className="preview-note">Illustrative engine-calculated example. Actual savings depend on your workload.</p></div>
  </section>;
}

export default function Page() {
  return <main><SiteHeader /><Hero />
    <div className="provider-strip" aria-label="Supported model providers"><span>OpenAI</span><span>Anthropic</span><span>Google Gemini</span><span>Mistral</span><span>DeepSeek</span><span>Together AI</span></div>
    <section id="toolkit" className="toolkit" aria-labelledby="toolkit-heading"><div className="section-intro"><h2 id="toolkit-heading">Five ways to spend less on inference.</h2><p>Compare model choices, caching, batching, routing and committed capacity in one estimate.</p></div><div className="toolkit-grid">{toolkit.map(([title, copy, first, second], index) => <article key={title}><div className={`toolkit-visual concept-${index}`}><span>{first}</span><span aria-hidden="true">→</span><strong>{second}</strong></div><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
    <section id="how-it-works" className="how-it-works" aria-labelledby="how-heading"><h2 id="how-heading">Your workload, from input to insight.</h2><p className="intro">Three steps to an estimate you can put to work.</p><ol className="steps-grid"><li><h3>Analyze</h3><p>Enter models, token volumes and task types.</p></li><li><h3>Optimize</h3><p>Review quality and compare eligible savings levers.</p></li><li><h3>Save</h3><p>Review estimates and share a report.</p></li></ol></section>
    <section className="analysis-showcase"><div><h2>Know the numbers before you switch.</h2><p className="intro">This example uses the same cost engine as your own report, with savings shown before any commitment discount.</p><Link className="hero-action" href="/calculator">Run a cost check →</Link></div><dl className="showcase-metrics"><div><dt>Monthly spend today</dt><dd>{usd(sample.currentMonthlyCostUsd)}</dd></div><div><dt>Self-serve optimized</dt><dd>{usd(sample.monthlyCostBeforeCommitmentUsd)}</dd></div><div className="highlight"><dt>Estimated annual savings before commitment</dt><dd>{usd(sample.monthlySavingsBeforeCommitmentUsd * 12)}</dd></div></dl></section>
    <section id="faq" className="faq" aria-labelledby="faq-heading"><div><h2 id="faq-heading">Frequently asked questions</h2><p>Understand the numbers and how your data is handled.</p><Link className="share-link" href="/faq">View all FAQs →</Link></div><div>{faq.slice(0, 4).map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section className="conversion-panel"><h2>Give your budget more room.</h2><Link className="hero-action" href="/calculator">Find my savings →</Link></section><SiteFooter /></main>;
}
