'use client';

import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { WorkloadEstimate } from '@/lib/cost-engine/calculate';
import type { CatalogModel } from '@/lib/cost-engine/pricing';
import { sampleWorkload } from '@/lib/sample-workload';
import { QUALITY_REQUIREMENTS, TASK_TYPES, type WorkloadLine } from '@/types/workload';
import { usd } from './savings-chart';

const tabs = ['Overview', 'Workloads', 'Models', 'Assumptions'] as const;
type Tab = (typeof tabs)[number];
const qualityLabels = { 'must-stay-frontier': 'Must stay frontier', 'good-enough-is-fine': 'Good enough is fine', 'cheapest-that-works': 'Cheapest that works' };
const taskLabels = { chat: 'Chat / assistant', 'classification-extraction': 'Classification / extraction', summarisation: 'Summarisation', 'code-generation': 'Code generation', 'rag-qa': 'RAG / Q&A', 'agentic-multi-step': 'Agentic / multi-step' };
const modelKey = (provider: string, modelId: string) => `${provider}:${modelId}`;

export default function HeroDemo({ initialEstimate }: { initialEstimate: Pick<WorkloadEstimate, 'currentMonthlyCostUsd' | 'monthlyCostBeforeCommitmentUsd' | 'monthlySavingsBeforeCommitmentUsd' | 'monthlySavingsByLeverUsd'> }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('Overview');
  const [line, setLine] = useState<WorkloadLine>(sampleWorkload);
  const [substitution, setSubstitution] = useState(true);
  const [routing, setRouting] = useState(true);
  const [transfer, setTransfer] = useState('');
  const [transferring, setTransferring] = useState(false);
  const [engine, setEngine] = useState<{ calculate: typeof import('@/lib/cost-engine/calculate')['calculateWorkload']; catalog: readonly CatalogModel[] } | null>(null);
  const [loadError, setLoadError] = useState(false);
  const loadingEngine = useRef(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const calculatedEstimate = useMemo(() => {
    if (!engine) return undefined;
    try { return engine.calculate({ lines: [line] }, { modelSubstitution: substitution, routing }); }
    catch { return null; }
  }, [engine, line, substitution, routing]);
  const estimate = calculatedEstimate === undefined ? initialEstimate : calculatedEstimate;
  const current = estimate?.currentMonthlyCostUsd ?? 0;
  const optimized = estimate?.monthlyCostBeforeCommitmentUsd ?? 0;
  const savings = estimate?.monthlySavingsBeforeCommitmentUsd ?? 0;
  const percent = current > 0 ? Math.round(savings / current * 100) : 0;
  const width = current > 0 ? optimized / current * 100 : 0;
  const active = estimate?.monthlySavingsByLeverUsd;
  const methods = [active?.downgrade ? 'Model choice' : '', active?.routing ? 'Routing' : '', active?.batch ? 'Batch' : '', active?.caching ? 'Caching' : ''].filter(Boolean);
  function update(patch: Partial<WorkloadLine>) { setLine(current => ({ ...current, ...patch })); }
  async function loadEngine() {
    if (engine || loadingEngine.current) return;
    loadingEngine.current = true;
    setLoadError(false);
    try {
      const [cost, pricing] = await Promise.all([import('@/lib/cost-engine/calculate'), import('@/lib/cost-engine/pricing')]);
      setEngine({ calculate: cost.calculateWorkload, catalog: pricing.MODEL_CATALOG });
    } catch { setLoadError(true); }
    finally { loadingEngine.current = false; }
  }
  function selectTab(next: Tab) { setTab(next); if (next !== 'Overview') void loadEngine(); }
  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const shift = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!shift && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + shift + tabs.length) % tabs.length;
    selectTab(tabs[next]); tabRefs.current[next]?.focus();
  }
  async function transferWorkload() {
    if (!estimate || transferring) return;
    setTransferring(true); setTransfer('');
    try {
      const { fromIntake, restoreDraft, persistDraft } = await import('@/lib/workload-draft');
      const draft = restoreDraft();
      if (draft.warning) throw new Error('Existing workload storage needs attention. Open the calculator to review it first.');
      if (draft.lines.length >= 50) throw new Error('The calculator already contains 50 lines. Remove a line before importing.');
      try { persistDraft([...draft.lines, fromIntake({ ...line, inferredFields: [] })]); } catch { /* Client navigation can use the in-memory draft. */ }
      router.push('/calculator');
    } catch (error) {
      setTransfer(error instanceof Error ? error.message : 'Could not transfer the workload.');
      setTransferring(false);
    }
  }
  function numberInput(key: 'requestsPerMonth' | 'averageInputTokensPerRequest' | 'averageOutputTokensPerRequest', label: string) {
    return <label>{label}<input type="number" min="0" step="1" value={line[key]} onChange={event => update({ [key]: Number(event.target.value) })} /></label>;
  }
  return <div className="hero-stage"><div className="hero-details demo-screen" aria-label="Interactive workload example">
    <aside className="preview-sidebar"><strong>BurnRate</strong><div role="tablist" aria-label="Product demo views">{tabs.map((name, index) => <button key={name} ref={element => { tabRefs.current[index] = element; }} id={`demo-tab-${index}`} role="tab" type="button" aria-selected={tab === name} aria-controls="demo-panel" tabIndex={tab === name ? 0 : -1} className={tab === name ? 'selected' : ''} onClick={() => selectTab(name)} onKeyDown={event => navigateTabs(event, index)}>{name}</button>)}</div></aside>
    <div className="preview-body" role="tabpanel" id="demo-panel" aria-labelledby={`demo-tab-${tabs.indexOf(tab)}`} tabIndex={0}>
      <h2>{tab === 'Overview' ? 'Cost overview' : tab === 'Workloads' ? 'Sample workload' : tab === 'Models' ? 'Compare models' : 'Optimization assumptions'}</h2>
      {tab === 'Overview' && <div className="preview-panel"><p className="preview-label">Estimated monthly savings</p><div className="preview-total" aria-live="polite" aria-atomic="true"><strong className="demo-number" key={savings}>{estimate ? usd(savings) : '—'}</strong> <span>/mo</span></div><p className="muted">{line.requestsPerMonth.toLocaleString('en-US')} monthly requests · before commitment</p><div className="preview-chart"><div className="preview-row"><span>Current spend</span><strong>{estimate ? usd(current) : '—'}</strong></div><div className="preview-track"><div className="preview-fill current" style={{ width: current > 0 ? '100%' : '0%' }} /></div><div className="preview-row"><span>Optimized estimate</span><strong>{estimate ? usd(optimized) : '—'}</strong></div><div className="preview-track"><div className="preview-fill optimized" style={{ width: `${width}%` }} /></div></div><div className="preview-bottom"><span>{methods.join(' · ') || 'No eligible savings levers'}</span><strong>−{percent}%</strong></div></div>}
      {tab !== 'Overview' && !engine && (loadError ? <button type="button" onClick={() => void loadEngine()}>Try loading the demo again</button> : <p role="status">Loading interactive controls…</p>)}
      {tab === 'Workloads' && engine && <div className="demo-fields">{numberInput('requestsPerMonth', 'Monthly requests')}{numberInput('averageInputTokensPerRequest', 'Avg. input tokens')}{numberInput('averageOutputTokensPerRequest', 'Avg. output tokens')}<label>Workload category<select value={line.taskType} onChange={event => update({ taskType: event.target.value as WorkloadLine['taskType'] })}>{TASK_TYPES.map(task => <option key={task} value={task}>{taskLabels[task]}</option>)}</select></label><label>Required quality<select value={line.qualityRequirement} onChange={event => update({ qualityRequirement: event.target.value as WorkloadLine['qualityRequirement'] })}>{QUALITY_REQUIREMENTS.map(quality => <option key={quality} value={quality}>{qualityLabels[quality]}</option>)}</select></label></div>}
      {tab === 'Models' && engine && <div className="demo-models"><label>Current model<select value={modelKey(line.model.provider, line.model.modelId)} onChange={event => { const model = engine.catalog.find(item => modelKey(item.provider, item.modelId) === event.target.value); if (model) update({ model: { provider: model.provider, modelId: model.modelId } }); }}>{engine.catalog.map(model => <option key={modelKey(model.provider, model.modelId)} value={modelKey(model.provider, model.modelId)}>{model.name}</option>)}</select></label><p className="muted">Quality-eligible alternatives before commitment. Select one to compare it as your current model.</p>{calculatedEstimate?.lines[0].modelOptions.map(option => <button className="demo-model" type="button" key={modelKey(option.provider, option.modelId)} onClick={() => update({ model: { provider: option.provider, modelId: option.modelId } })}><span><strong>{option.name}</strong><small>{option.qualityTier} tier · {usd(Math.max(0, current - option.monthlyCostBeforeCommitmentUsd))}/mo potential savings</small></span><strong>{usd(option.monthlyCostBeforeCommitmentUsd)}/mo</strong></button>)}{calculatedEstimate?.lines[0].modelOptions.length === 0 && <p className="muted">No catalog model matches this quality and token volume.</p>}</div>}
      {tab === 'Assumptions' && engine && <div className="demo-assumptions"><label>Repeated prompt prefix <strong>{Math.round(line.repeatedPrefixShare * 100)}%</strong><input aria-label="Demo repeated prefix" type="range" min="0" max="1" step="0.01" value={line.repeatedPrefixShare} onChange={event => update({ repeatedPrefixShare: Number(event.target.value) })} /></label><label>Batchable requests <strong>{Math.round(line.batchEligibleShare * 100)}%</strong><input aria-label="Demo batchable requests" type="range" min="0" max="1" step="0.01" value={line.batchEligibleShare} onChange={event => update({ batchEligibleShare: Number(event.target.value) })} /></label><label className="demo-switch"><input type="checkbox" checked={substitution} onChange={event => setSubstitution(event.target.checked)} />Allow model substitution</label><label className="demo-switch"><input type="checkbox" checked={routing} onChange={event => setRouting(event.target.checked)} />Allow smart routing</label><p className="muted">Caching depends on provider minimum prefix lengths. Routing assumes 30% easy requests and is unavailable for frontier-only or complex tasks. The full calculator evaluates both model strategies.</p></div>}
      {!estimate && <p role="alert">Enter non-negative usage within the selected model’s token limits.</p>}
      {tab !== 'Overview' && estimate && <p className="demo-result" aria-live="polite">Estimated savings <strong>{usd(savings)}/mo</strong></p>}
      <div className="demo-transfer"><button type="button" className="demo-transfer-button" disabled={!estimate || transferring} onClick={transferWorkload}>{transferring ? 'Opening calculator…' : 'Analyse my own workload →'}</button>{transfer && <p role="status">{transfer}</p>}</div>
    </div>
  </div><p className="preview-note">Interactive example · estimates before commitment. Workload inputs transfer to the calculator; demo-only model strategy switches reset to normal optimization.</p></div>;
}
