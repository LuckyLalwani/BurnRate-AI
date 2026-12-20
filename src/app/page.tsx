import Link from 'next/link';
import { SiteHeader, SiteFooter } from '@/components/site-shell';
import { faq } from '@/lib/faq';
import { sampleWorkload } from '@/lib/sample-workload';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import { usd } from '@/components/savings-chart';
import HeroDemo from '@/components/hero-demo';
import LandingReveal from '@/components/landing-reveal';

const sample = calculateWorkload({ lines: [sampleWorkload] });
const levers = [
  ['Model choice', 'downgrade'],
  ['Prompt caching', 'caching'],
  ['Batch pricing', 'batch'],
  ['Smart routing', 'routing'],
  ['Optional commitment', 'committedCapacity'],
] as const;

function Toolkit() {
  const line = sample.lines[0];
  return <section data-scroll-reveal id="toolkit" className="toolkit" aria-labelledby="toolkit-heading">
    <div className="section-intro toolkit-intro">
      <h2 id="toolkit-heading">Five ways to spend less on inference.<span>See the impact before you switch.</span></h2>
    </div>
    <div className="toolkit-showcase">
      <article>
        <div className="toolkit-preview">
          <div className="toolkit-window">
            <h3>Model comparison</h3>
            <div className="toolkit-current"><span>Current model</span><strong>{line.currentModel.name}</strong><span>{usd(line.currentMonthlyCostUsd)}/mo</span></div>
            <div className="toolkit-options">
              {line.modelOptions.map(option => <div key={`${option.provider}:${option.modelId}`}><span><strong>{option.name}</strong><small>{option.qualityTier} tier</small></span><strong>{usd(option.monthlyCostBeforeCommitmentUsd)}/mo</strong></div>)}
            </div>
          </div>
        </div>
        <div className="toolkit-caption"><h3>Choose the right model for each workload.</h3><p>Compare quality-eligible alternatives and estimated costs across providers.</p></div>
      </article>
      <article>
        <div className="toolkit-preview">
          <div className="toolkit-window">
            <h3>Savings breakdown</h3>
            <div className="toolkit-savings"><span>Monthly savings before commitment</span><strong>{usd(sample.monthlySavingsBeforeCommitmentUsd)}</strong></div>
            <div className="toolkit-levers">
              {levers.map(([label, key]) => <div key={key}><span>{label}</span><strong>{usd(sample.monthlySavingsByLeverUsd[key])}/mo</strong></div>)}
            </div>
          </div>
        </div>
        <div className="toolkit-caption"><h3>Understand where every dollar goes.</h3><p>Evaluate caching, batching, routing and optional committed capacity in one explainable estimate.</p></div>
      </article>
    </div>
    <p className="toolkit-example-note">Illustrative workload · estimates use the same cost engine as the calculator.</p>
  </section>;
}

function Hero() {
  return <section className="hero"><div className="hero-copy"><h1>Make every token earn its keep.</h1><p className="intro">Compare model prices, caching and batch strategies against your workload. See where your AI budget could go further.</p><div className="hero-actions"><Link className="hero-action" href="/calculator">Check my AI bill <span aria-hidden="true">→</span></Link><Link className="hero-secondary" href="/#toolkit">Explore the toolkit <span aria-hidden="true">↓</span></Link></div><p className="hero-reassurance">Free to use · No login · Results first</p></div>
  <HeroDemo initialEstimate={sample} />
  </section>;
}

export default function Page() {
  return <><SiteHeader /><main className="landing-main"><LandingReveal /><div className="landing-inner"><Hero /></div>
    <div data-scroll-reveal className="provider-strip" aria-label="Supported model providers"><span>OpenAI</span><span>Anthropic</span><span>Google Gemini</span><span>Mistral</span><span>DeepSeek</span><span>Together AI</span></div>
    <div className="landing-inner">
    <Toolkit />
    <section data-scroll-reveal id="how-it-works" className="how-it-works" aria-labelledby="how-heading"><h2 id="how-heading">Your workload, from input to insight.</h2><p className="intro">Three steps to an estimate you can put to work.</p><ol className="steps-grid"><li><h3>Analyze</h3><p>Enter models, token volumes and task types.</p></li><li><h3>Optimize</h3><p>Review quality and compare eligible savings levers.</p></li><li><h3>Save</h3><p>Review estimates and share a report.</p></li></ol></section>
    <section data-scroll-reveal className="analysis-showcase"><div><h2>Know the numbers before you switch.</h2><p className="intro">This example uses the same cost engine as your own report, with savings shown before any commitment discount.</p><Link className="hero-action" href="/calculator">Run a cost check →</Link></div><dl className="showcase-metrics"><div><dt>Monthly spend today</dt><dd>{usd(sample.currentMonthlyCostUsd)}</dd></div><div><dt>Self-serve optimized</dt><dd>{usd(sample.monthlyCostBeforeCommitmentUsd)}</dd></div><div className="highlight"><dt>Estimated annual savings before commitment</dt><dd>{usd(sample.monthlySavingsBeforeCommitmentUsd * 12)}</dd></div></dl></section>
    <section data-scroll-reveal id="faq" className="faq" aria-labelledby="faq-heading"><div><h2 id="faq-heading">Frequently asked questions</h2><p>Understand the numbers and how your data is handled.</p><Link className="share-link" href="/faq">View all FAQs →</Link></div><div>{faq.slice(0, 4).map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section data-scroll-reveal className="conversion-panel"><h2>Give your budget more room.</h2><Link className="hero-action" href="/calculator">Find my savings →</Link></section><SiteFooter /></div></main></>;
}
