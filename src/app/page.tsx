import Link from 'next/link';
import CalculatorEntry from '@/components/calculator-entry';

const faq = [
  ['Is my data stored?', 'Your draft stays in this browser. A plain-English description is sent to the intake service when you choose extraction. Saving a report creates a public link with workload volumes and estimates. Contact details stay private.'],
  ['How accurate is this?', 'Estimates use published token prices and your supplied usage. Task-level quality tiers and routing assumptions are approximations. Compare representative requests before changing models.'],
  ['Do I need an account or API key?', 'No. Enter your workload manually or use the optional plain-English intake. You only need an email to save a public report.'],
  ['Can I compare different workloads?', 'Yes. Add multiple lines and confirm each one to calculate combined savings across providers and tasks.'],
  ['What does the committed capacity discount mean?', 'The calculator models an illustrative 20% discount on the remaining provider bill, and also shows the amount before that assumption.'],
] as const;

export default function Page() {
  return <main>
    <CalculatorEntry />
    <section id="how-it-works" className="how-it-works" aria-labelledby="how-heading">
      <h2 id="how-heading">From workload to savings.</h2>
      <div className="steps-grid">
        <article><span className="step-icon" aria-hidden="true">↗</span><h3>Describe your workload</h3><p>Enter your models, requests, token volumes and task types.</p></article>
        <article><span className="step-icon" aria-hidden="true">≋</span><h3>Compare five optimization levers</h3><p>Review model alternatives, caching, batch pricing, routing and committed capacity.</p></article>
        <article><span className="step-icon" aria-hidden="true">✓</span><h3>Get a report you can share</h3><p>See monthly and annual estimates with transparent assumptions and save a public link.</p></article>
      </div>
    </section>
    <section id="faq" className="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently asked questions</h2>
      {faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
    </section>
    <footer className="site-footer">
      <div><Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">▥</span> BurnRate AI</Link><p>Independent estimates for LLM workloads.</p></div>
      <nav aria-label="Footer navigation"><a href="#calculator">Calculator</a><a href="#how-it-works">How it works</a><a href="#faq">FAQ</a></nav>
      <p className="footer-note">Built for the Meterline assignment · Estimates are illustrative.</p>
    </footer>
  </main>;
}
