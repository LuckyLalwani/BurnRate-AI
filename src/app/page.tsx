import WorkloadEditor from '@/components/workload-line-editor';

const faq = [
  ['Is my data stored?', 'Your draft stays in this browser. A plain-English description is sent to the intake service when you choose extraction. Saving a report creates a public link with workload volumes and estimates. Contact details stay private.'],
  ['How accurate is this?', 'Estimates use published token prices and your supplied usage. Task-level quality tiers and routing assumptions are approximations. Compare representative requests before changing models.'],
  ['Do I need an account or API key?', 'No. Enter your workload manually or use the optional plain-English intake. You only need an email to save a public report.'],
  ['Can I compare different workloads?', 'Yes. Add multiple lines and confirm each one to calculate combined savings across providers and tasks.'],
  ['What does the committed capacity discount mean?', 'The calculator models an illustrative 20% discount on the remaining provider bill, and also shows the amount before that assumption.'],
] as const;

export default function Page() {
  return <main>
    <header className="site-header">
      <div className="brand"><span className="brand-mark" aria-hidden="true">▥</span> BurnRate AI</div>
      <nav aria-label="Main navigation"><a href="#calculator">Calculator</a><a href="#faq">FAQ</a></nav>
    </header>
    <section className="hero">
      <div>
        <p className="eyebrow">LLM COST OPTIMIZER</p>
        <h1>Make every token <em>count.</em></h1>
        <p className="intro">Find cheaper models, uncover missed discounts, and see how much your LLM workload could save each year. Free, no login required.</p>
        <a className="hero-action" href="#calculator">Estimate my savings <span aria-hidden="true">↘</span></a>
      </div>
      <aside className="hero-details" aria-label="Estimator coverage">
        <div className="hero-stat"><strong>18</strong><span>Models compared</span></div>
        <div className="hero-stat"><strong>6</strong><span>Billing providers</span></div>
        <div className="hero-stat"><strong>5</strong><span>Optimization levers</span></div>
        <p>Published pricing. Task-specific model tiers. Transparent calculations.</p>
      </aside>
    </section>
    <section id="calculator" className="calculator" aria-labelledby="calculator-heading">
      <h2 id="calculator-heading">Build your workload</h2>
      <p className="intro">Describe your traffic, or enter one line for each distinct workload.</p>
      <WorkloadEditor />
    </section>
    <section id="faq" className="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently asked questions</h2>
      {faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
    </section>
    <footer className="site-footer"><span>BurnRate AI</span><span>Independent estimates for LLM workloads.</span></footer>
  </main>;
}
