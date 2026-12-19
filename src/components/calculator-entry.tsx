'use client';

import Link from 'next/link';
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
      <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">▥</span> BurnRate AI</Link>
      <nav aria-label="Main navigation"><a href="#calculator" onClick={start}>Calculator</a><a href="#how-it-works">How it works</a><a href="#faq">FAQ</a></nav>
    </header>
    <section className="hero">
      <div>
        <h1>Make every token <span>count.</span></h1>
        <p className="intro">Find cheaper models, uncover missed discounts, and see how much your LLM workload could save each year. Free, no login required.</p>
        <div className="hero-actions"><a className="hero-action" href="#calculator" onClick={start}>Estimate my savings <span aria-hidden="true">→</span></a><a className="hero-secondary" href="#how-it-works">How it works <span aria-hidden="true">↓</span></a></div>
      </div>
      <aside className="hero-details" aria-label="Illustrative savings estimate">
        <h2>See where your budget goes.</h2>
        <p className="preview-label">Example monthly savings</p>
        <div className="preview-total">$840 <span>/ month</span></div>
        <div className="preview-row"><span>Current spend</span><strong>$1,400</strong></div>
        <div className="preview-track"><div className="preview-fill current" /></div>
        <div className="preview-row"><span>Optimized estimate</span><strong>$560</strong></div>
        <div className="preview-track"><div className="preview-fill optimized" /></div>
        <p className="preview-note">Illustrative only. Actual savings depend on your workload.</p>
      </aside>
    </section>
    <div className="provider-strip" aria-label="Supported model providers">
      <span>OpenAI</span><span>Anthropic</span><span>Google Gemini</span><span>Mistral</span><span>DeepSeek</span><span>Groq</span>
    </div>
    <section id="calculator" className="calculator" aria-labelledby="calculator-heading">
      <h2 id="calculator-heading">Build your workload</h2>
      <p className="intro">Describe your traffic, or enter one line for each distinct workload.</p>
      {started || restored ? <Suspense fallback={<p role="status" className="empty">Loading workload editor…</p>}><WorkloadEditor /></Suspense> :
        <div className="calculator-launch"><p>Start with plain-English intake or manual entry.</p><button className="primary" onClick={start}>Start calculator</button></div>}
    </section>
  </>;
}
