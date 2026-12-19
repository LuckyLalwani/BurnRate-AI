import WorkloadEditor from '@/components/workload-line-editor';

export default function CalculatorEntry() {
  return <section id="calculator" className="calculator" aria-labelledby="calculator-heading">
    <div className="calculator-intro"><h1 id="calculator-heading">Big ideas. Smaller bills.</h1>
    <p className="intro">Describe your workload. See what model choices, caching, batch pricing and smart routing could save you each month.</p></div>
    <div className="section-heading"><h2>Describe your workload</h2></div><p className="muted">Enter a description, attach a monthly usage CSV or add a line manually. Review every input before calculating.</p>
    <WorkloadEditor />
  </section>;
}
