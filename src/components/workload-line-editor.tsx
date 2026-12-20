'use client';

import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import Link from 'next/link';
import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { PROVIDERS, QUALITY_REQUIREMENTS, TASK_TYPES } from '@/types/workload';
import { fromIntake, newLine, numberFields, persistDraft, restoreDraft, confirmedWorkload, validateDraft, type Draft } from '@/lib/workload-draft';
import IntakeBox from './intake-box';
import CsvImport from './csv-import';
import { sampleWorkload } from '@/lib/sample-workload';

type Field = Draft['inferredFields'][number];
const providers = { openai: 'OpenAI', anthropic: 'Anthropic', google: 'Google', mistral: 'Mistral', deepseek: 'DeepSeek', together: 'Together' };
function Line({ line, index, update, remove }: { line: Draft; index: number; update: (value: Draft) => void; remove: () => void }) {
  const [errors, setErrors] = useState<string[]>([]);
  function edit(patch: Partial<Draft>, ...fields: Field[]) {
    update({ ...line, ...patch, confirmed: false, inferredFields: line.inferredFields.filter(f => !fields.includes(f)) });
    setErrors([]);
  }
  function field(key: Field, label: string, control: ReactNode) {
    return <label key={key}><span>{label} {line.inferredFields.includes(key) && <small>Inferred</small>}</span>{control}</label>;
  }
  function confirm() {
    const result = validateDraft(line);
    if (!result.success) {
      setErrors(result.error.issues.map(issue => {
        const key = String(issue.path[2]);
        return (numberFields[key as keyof typeof numberFields] ?? 'Model') + ' — ' + issue.message;
      }));
      return;
    }
    update({ ...line, confirmed: true, inferredFields: [] });
    setErrors([]);
  }
  function percentField(key: 'repeatedPrefixShare' | 'batchEligibleShare', label: string) {
    const percent = Number(line[key]) * 100;
    const display = Number.isFinite(percent) ? new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(percent) : '0';
    return <label className="share-field"><span>{label}: <strong>{display}%</strong> {line.inferredFields.includes(key) && <small>Inferred</small>}</span>
      <input type="range" min="0" max="1" step="any" value={line[key]} aria-label={label + (line.inferredFields.includes(key) ? ' Inferred' : '')} aria-valuetext={`${display}%`} onChange={e => edit({ [key]: String(Math.round(Number(e.target.value) * 100) / 100) }, key)} />
      <span className="range-endpoints" aria-hidden="true"><span>0%</span><span>100%</span></span>
    </label>;
  }
  return <fieldset data-scroll-reveal className="workload-card" aria-label={`Line ${index + 1}`}><div className="workload-card-title"><span className="workload-marker" aria-hidden="true">▦</span> Workload line {index + 1}</div>
    <div className="fields">
      {field('model.provider', 'Provider', <select value={line.provider} onChange={e => {
        const model = MODEL_CATALOG.find(m => m.provider === e.target.value)!;
        edit({ provider: model.provider, modelId: model.modelId }, 'model.provider', 'model.modelId');
      }}>{PROVIDERS.map(p => <option key={p} value={p}>{providers[p]}</option>)}</select>)}
      {field('model.modelId', 'Model', <select value={line.modelId} onChange={e => edit({ modelId: e.target.value }, 'model.modelId')}>
        {MODEL_CATALOG.filter(m => m.provider === line.provider).map(m => <option key={m.modelId} value={m.modelId}>{m.name}</option>)}</select>)}
      {field('taskType', 'Task', <select value={line.taskType} onChange={e => edit({ taskType: e.target.value as Draft['taskType'] }, 'taskType')}>
        {TASK_TYPES.map(t => <option key={t} value={t}>{t.replaceAll('-', ' ')}</option>)}</select>)}
      {(['requestsPerMonth', 'averageInputTokensPerRequest', 'averageOutputTokensPerRequest'] as const).map(key => field(key, numberFields[key],
        <input type="number" min="0" step={key === 'requestsPerMonth' ? 1 : 'any'}
          value={line[key]} onChange={e => edit({ [key]: e.target.value }, key)} />))}
      {field('qualityRequirement', 'Quality requirement', <select value={line.qualityRequirement} onChange={e => edit({ qualityRequirement: e.target.value as Draft['qualityRequirement'] }, 'qualityRequirement')}>
        {QUALITY_REQUIREMENTS.map(q => <option key={q} value={q}>{q.replaceAll('-', ' ')}</option>)}</select>)}
      <div className="share-fields">{percentField('repeatedPrefixShare', 'Repeated prefix share')}{percentField('batchEligibleShare', 'Batchable share')}</div>
    </div>
    {errors.length > 0 && <ul role="alert">{errors.map(error => <li key={error}>{error}</li>)}</ul>}
    <div className="actions"><button disabled={line.confirmed} onClick={confirm}>{line.confirmed ? 'Confirmed' : 'Confirm line'}</button>
      <button className="remove" onClick={remove}>Remove line</button></div>
  </fieldset>;
}

function Editor() {
  const [initial] = useState(restoreDraft);
  const [lines, renderLines] = useState(initial.lines);
  const latest = useRef(lines);
  const [warning, setWarning] = useState(initial.warning);
  function setLines(revise: (current: Draft[]) => Draft[]) {
    const next = revise(latest.current);
    latest.current = next;
    renderLines(next);
    try {
      persistDraft(next);
      setWarning('');
    } catch {
      setWarning('Browser storage is unavailable. Edits will last for this session only.');
    }
  }
  const confirmed = confirmedWorkload(lines);
  return <>
    <IntakeBox onExtract={data => {
      const additions = data.lines.map(fromIntake);
      setLines(current => [...current, ...additions]);
    }} />
    <CsvImport onImport={additions => {
      if (latest.current.length + additions.length > 50) throw new Error('Import would exceed 50 workload lines. Remove some lines and try again.');
      setLines(current => [...current, ...additions]);
    }} />
    <section data-scroll-reveal className="sample-workload" aria-labelledby="sample-heading"><div><h3 id="sample-heading">Try a sample workload</h3><p className="muted">Explore 125,000 monthly Q&amp;A requests. Adds an editable example without replacing your existing lines.</p></div><button className="primary" disabled={lines.length >= 50} onClick={() => setLines(current => [...current, fromIntake({ ...sampleWorkload, inferredFields: [] })])}>Load sample workload</button></section>
    <section className="workload-review" aria-label="Workload lines"><div className="section-heading"><div><h2>Review your workloads</h2><p className="muted">Check and edit each field, especially values marked inferred. Confirm every line, then select See my savings.</p></div>
      <button onClick={() => { const line = newLine(); setLines(current => [...current, line]); }}>Add line manually</button></div>
      {warning && <p role="status">{warning}</p>}
      {lines.length === 0 && <p className="empty">Your workload lines will appear here.</p>}
      {lines.map((line, index) => <Line key={line.id} line={line} index={index}
        update={next => setLines(current => current.map(l => l.id === line.id ? next : l))}
        remove={() => setLines(current => current.filter(l => l.id !== line.id))} />)}
    </section>
    <div data-scroll-reveal className="calculate-action"><p role="status">{confirmed ? 'All workload lines are confirmed.' : 'Confirm every workload line to calculate your savings.'}</p>
      {confirmed ? <Link prefetch={false} className="hero-action" href="/results">See my savings <span aria-hidden="true">→</span></Link> : <button className="primary" disabled>See my savings →</button>}</div>
  </>;
}

const subscribe = () => () => {};
export default function WorkloadEditor() {
  const browserReady = useSyncExternalStore(subscribe, () => true, () => false);
  return browserReady ? <Editor /> : <div className="editor-loading"><p role="status">Loading workload editor…</p></div>;
}
