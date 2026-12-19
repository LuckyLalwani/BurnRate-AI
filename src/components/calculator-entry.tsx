import WorkloadEditor from '@/components/workload-line-editor';

export default function CalculatorEntry() {
  return <section id="calculator" className="calculator" aria-labelledby="calculator-heading">
    <h1 id="calculator-heading">Build your workload</h1>
    <p className="intro">Describe your traffic, or enter one line for each distinct workload. Review and confirm every line to calculate your savings.</p>
    <WorkloadEditor />
  </section>;
}
