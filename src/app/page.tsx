import WorkloadEditor from '@/components/workload-line-editor';

export default function Page() {
  return <main>
    <header><span className="brand-mark" aria-hidden="true">▥</span> BurnRate AI</header>
    <h1>Workload editor</h1>
    <p className="intro">Describe your LLM traffic or enter the numbers yourself. Use one line for each distinct workload.</p>
    <WorkloadEditor />
  </main>;
}
