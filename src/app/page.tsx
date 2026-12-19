import Link from 'next/link';
import { SiteHeader, SiteFooter } from '@/components/site-shell';
import { faq } from '@/lib/faq';
import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import { usd } from '@/components/savings-chart';

const sampleModel = MODEL_CATALOG[0];
const sample = calculateWorkload({ lines: [{ id: 'sample', model: { provider: sampleModel.provider, modelId: sampleModel.modelId }, requestsPerMonth: 1_000_000, averageInputTokensPerRequest: 1000, averageOutputTokensPerRequest: 200, taskType: 'classification-extraction', qualityRequirement: 'cheapest-that-works', repeatedPrefixShare: .2, batchEligibleShare: .5 }] });
const reduction = sample.currentMonthlyCostUsd > 0 ? Math.round(sample.monthlySavingsBeforeCommitmentUsd / sample.currentMonthlyCostUsd * 100) : 0;
const optimizedWidth = 100 - reduction;
const toolkit = [
  ['Model comparison', 'Compare providers and models against your stated quality requirements.', 'Current model', 'Eligible alternatives'],
  ['Prompt caching', 'Reuse repeated instructions and shared context where provider pricing supports it.', 'Repeated prefix', 'New input'],
  ['Batch processing', 'Estimate discounts for work that can wait for asynchronous execution.', 'Immediate', 'Batch later'],
  ['Smart routing', 'Explore sending simpler requests to economical models.', 'Simple task', 'Complex task'],
  ['Workload simulation', 'Enter request volumes, token counts and task requirements before reviewing estimates.', 'Describe', 'Review'],
  ['Cost analysis', 'Understand every savings lever and share a report with transparent assumptions.', 'Compare costs', 'Share report'],
] as const;

function Hero() {
  return <section className="hero"><div className="hero-copy"><h1>Understand and reduce<br className="desktop-break" /> your AI costs.</h1><p className="intro">BurnRate AI analyzes your workloads, simulates optimizations and shows how much you could save on LLM spending.</p><div className="hero-actions"><Link className="hero-action" href="/calculator">Try calculator <span aria-hidden="true">→</span></Link><Link className="hero-secondary" href="/#toolkit">Explore features <span aria-hidden="true">↓</span></Link></div><p className="hero-reassurance">Free to use · No login · Results first</p></div>
  <div className="hero-stage"><div className="hero-details" aria-label="Illustrative sample calculated by BurnRate AI"><aside className="preview-sidebar" aria-hidden="true"><strong>BurnRate AI</strong><span className="selected">Overview</span><span>Workloads</span><span>Models</span><span>Assumptions</span></aside><div className="preview-body"><h2>Cost overview</h2><div className="preview-panel"><p className="preview-label">Estimated monthly savings</p><div className="preview-total">{usd(sample.monthlySavingsBeforeCommitmentUsd)} <span>/mo</span></div><p className="muted">Example workload · before optional commitment</p><div className="preview-chart"><div className="preview-row"><span>Current spend</span><strong>{usd(sample.currentMonthlyCostUsd)}</strong></div><div className="preview-track"><div className="preview-fill current" /></div><div className="preview-row"><span>Optimized estimate</span><strong>{usd(sample.monthlyCostBeforeCommitmentUsd)}</strong></div><div className="preview-track"><div className="preview-fill optimized" style={{ width: `${optimizedWidth}%` }} /></div></div><div className="preview-bottom"><span>Model choice · Caching · Batch · Routing</span><strong>−{reduction}%</strong></div></div></div></div><p className="preview-note">Illustrative engine-calculated example. Actual savings depend on your workload.</p></div>
  </section>;
}

export default function Page() {
  return <main><SiteHeader /><Hero />
    <div className="provider-strip" aria-label="Supported model providers"><span>OpenAI</span><span>Anthropic</span><span>Google Gemini</span><span>Mistral</span><span>DeepSeek</span><span>Together AI</span></div>
    <section id="toolkit" className="toolkit" aria-labelledby="toolkit-heading"><div className="section-intro"><h2 id="toolkit-heading">Built for teams shipping with LLMs.</h2><p>Practical ways to optimize inference costs across the stack.</p></div><div className="toolkit-grid">{toolkit.map(([title, copy, first, second], index) => <article key={title}><div className={`toolkit-visual concept-${index}`}><span>{first}</span><span aria-hidden="true">→</span><strong>{second}</strong></div><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
    <section id="how-it-works" className="how-it-works" aria-labelledby="how-heading"><h2 id="how-heading">A simple workflow to lower costs.</h2><p className="intro">From workload analysis to savings, in one place.</p><ol className="steps-grid"><li><h3>Analyze</h3><p>Enter models, token volumes and task types.</p></li><li><h3>Optimize</h3><p>Review quality and compare eligible savings levers.</p></li><li><h3>Save</h3><p>Review estimates and share a report.</p></li></ol></section>
    <section className="analysis-showcase"><div><h2>See the impact before you switch.</h2><p className="intro">This sample is calculated by the same deterministic engine used for your own workload.</p><Link className="hero-action" href="/calculator">Run a cost check →</Link></div><dl className="showcase-metrics"><div><dt>Monthly spend today</dt><dd>{usd(sample.currentMonthlyCostUsd)}</dd></div><div><dt>Self-serve optimized</dt><dd>{usd(sample.monthlyCostBeforeCommitmentUsd)}</dd></div><div className="highlight"><dt>Estimated annual savings before commitment</dt><dd>{usd(sample.monthlySavingsBeforeCommitmentUsd * 12)}</dd></div></dl></section>
    <section id="faq" className="faq" aria-labelledby="faq-heading"><div><h2 id="faq-heading">Frequently asked questions</h2><p>Understand the numbers and how your data is handled.</p><Link className="share-link" href="/faq">View all FAQs →</Link></div><div>{faq.slice(0, 4).map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section className="conversion-panel"><h2>Start optimizing today.</h2><Link className="hero-action" href="/calculator">Get started →</Link></section><SiteFooter /></main>;
}
