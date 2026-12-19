import WorkloadEditor from '@/components/workload-line-editor';

export default function CalculatorEntry() {
  return <section id="calculator" className="calculator" aria-labelledby="calculator-heading">
    <h1 id="calculator-heading">Run the numbers</h1>
    <p className="intro">Describe your AI usage or add each workload manually. Confirm the inputs to see the estimated savings.</p>
    <WorkloadEditor />
  </section>;
}
