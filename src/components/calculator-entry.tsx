'use client';

import { lazy, Suspense, useState, useSyncExternalStore } from 'react';
import { storageKey } from '@/lib/workload-storage-key';

const WorkloadEditor = lazy(() => import('./workload-line-editor'));
const subscribe = () => () => {};
function hasDraft() {
  if (location.hash === '#calculator') return true;
  try {
    const saved = localStorage.getItem(storageKey);
    return Boolean(saved && saved !== '[]');
  } catch {
    return false;
  }
}

export default function CalculatorEntry() {
  const [started, setStarted] = useState(false);
  const restored = useSyncExternalStore(subscribe, hasDraft, () => false);
  function start() { setStarted(true); }
  return <>
    <header className="site-header">
      <div className="brand"><span className="brand-mark" aria-hidden="true">▥</span> BurnRate AI</div>
      <nav aria-label="Main navigation"><a href="#calculator" onClick={start}>Calculator</a><a href="#faq">FAQ</a></nav>
    </header>
    <section className="hero">
      <div>
        <p className="eyebrow">LLM COST OPTIMIZER</p>
        <h1>Make every token <em>count.</em></h1>
        <p className="intro">Find cheaper models, uncover missed discounts, and see how much your LLM workload could save each year. Free, no login required.</p>
        <a className="hero-action" href="#calculator" onClick={start}>Estimate my savings <span aria-hidden="true">↘</span></a>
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
      {started || restored ? <Suspense fallback={<p role="status" className="empty">Loading workload editor…</p>}><WorkloadEditor /></Suspense> :
        <div className="calculator-launch"><p>Start with plain-English intake or manual entry.</p><button className="primary" onClick={start}>Start calculator</button></div>}
    </section>
  </>;
}
