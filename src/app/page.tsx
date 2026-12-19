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
    <section id="faq" className="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently asked questions</h2>
      {faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
    </section>
    <footer className="site-footer"><span>BurnRate AI</span><span>Independent estimates for LLM workloads.</span></footer>
  </main>;
}
