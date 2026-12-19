'use client';

import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { PROVIDERS, QUALITY_REQUIREMENTS, TASK_TYPES } from '@/types/workload';
import { fromIntake, newLine, numberFields, savedLines, storageKey, validateDraft, type Draft } from '@/lib/workload-draft';
import IntakeBox from './intake-box';
import ResultsBreakdown from './results-breakdown';
import LeadCapture from './lead-capture-modal';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import type { WorkloadLine } from '@/types/workload';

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
  return <fieldset><legend>Line {index + 1}</legend>
    <div className="fields">
      {field('model.provider', 'Provider', <select value={line.provider} onChange={e => {
        const model = MODEL_CATALOG.find(m => m.provider === e.target.value)!;
        edit({ provider: model.provider, modelId: model.modelId }, 'model.provider', 'model.modelId');
      }}>{PROVIDERS.map(p => <option key={p} value={p}>{providers[p]}</option>)}</select>)}
      {field('model.modelId', 'Model', <select value={line.modelId} onChange={e => edit({ modelId: e.target.value }, 'model.modelId')}>
        {MODEL_CATALOG.filter(m => m.provider === line.provider).map(m => <option key={m.modelId} value={m.modelId}>{m.name}</option>)}</select>)}
      {field('taskType', 'Task', <select value={line.taskType} onChange={e => edit({ taskType: e.target.value as Draft['taskType'] }, 'taskType')}>
        {TASK_TYPES.map(t => <option key={t} value={t}>{t.replaceAll('-', ' ')}</option>)}</select>)}
      {field('qualityRequirement', 'Quality requirement', <select value={line.qualityRequirement} onChange={e => edit({ qualityRequirement: e.target.value as Draft['qualityRequirement'] }, 'qualityRequirement')}>
        {QUALITY_REQUIREMENTS.map(q => <option key={q} value={q}>{q.replaceAll('-', ' ')}</option>)}</select>)}
      {(Object.keys(numberFields) as (keyof typeof numberFields)[]).map(key => field(key, numberFields[key],
        <input type="number" min="0" max={key.endsWith('Share') ? 1 : undefined} step={key === 'requestsPerMonth' ? 1 : 'any'}
          value={line[key]} onChange={e => edit({ [key]: e.target.value }, key)} />))}
    </div>
    {errors.length > 0 && <ul role="alert">{errors.map(error => <li key={error}>{error}</li>)}</ul>}
    <div className="actions"><button disabled={line.confirmed} onClick={confirm}>{line.confirmed ? 'Confirmed' : 'Confirm line'}</button>
      <button className="remove" onClick={remove}>Remove line</button></div>
  </fieldset>;
}

function restore() {
  try {
    const raw = localStorage.getItem(storageKey);
    const lines = raw ? savedLines.parse(JSON.parse(raw)) : [];
    return { lines: lines.map(line => line.confirmed && (!validateDraft(line).success || line.inferredFields.length > 0)
      ? { ...line, confirmed: false } : line), warning: '' };
  } catch {
    return { lines: [], warning: 'The saved draft could not be loaded.' };
  }
}

function Editor() {
  const [initial] = useState(restore);
  const [lines, renderLines] = useState(initial.lines);
  const latest = useRef(lines);
  const [warning, setWarning] = useState(initial.warning);
  function setLines(revise: (current: Draft[]) => Draft[]) {
    const next = revise(latest.current);
    latest.current = next;
    renderLines(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setWarning('');
    } catch {
      setWarning('Browser storage is unavailable. Edits will last for this session only.');
    }
  }
  const confirmed: WorkloadLine[] = [];
  for (const line of lines) {
    if (!line.confirmed) continue;
    const result = validateDraft(line);
    if (result.success) {
      const { inferredFields, ...workloadLine } = result.data.lines[0];
      if (inferredFields.length === 0) confirmed.push(workloadLine);
    }
  }
  const estimate = lines.length && confirmed.length === lines.length
    ? calculateWorkload({ lines: confirmed }) : null;
  return <>
    <IntakeBox onExtract={data => {
      const additions = data.lines.map(fromIntake);
      setLines(current => [...current, ...additions]);
    }} />
    <section aria-label="Workload lines"><div className="section-heading"><h2>Workload lines</h2>
      <button onClick={() => { const line = newLine(); setLines(current => [...current, line]); }}>Add line manually</button></div>
      {warning && <p role="status">{warning}</p>}
      {lines.length === 0 && <p className="empty">Your workload lines will appear here.</p>}
      {lines.map((line, index) => <Line key={line.id} line={line} index={index}
        update={next => setLines(current => current.map(l => l.id === line.id ? next : l))}
        remove={() => setLines(current => current.filter(l => l.id !== line.id))} />)}
    </section>
    {estimate ? <><ResultsBreakdown estimate={estimate} /><LeadCapture lines={confirmed} estimate={estimate} /></> : lines.length > 0 &&
      <p role="status" className="results-note">Confirm all workload lines to see your savings estimate.</p>}
  </>;
}

const subscribe = () => () => {};
export default function WorkloadEditor() {
  const browserReady = useSyncExternalStore(subscribe, () => true, () => false);
  return browserReady ? <Editor /> : <p>Loading workload editor…</p>;
}
