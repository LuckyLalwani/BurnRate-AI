'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { eligiblePurpose, spendBands, reportIdSchema, type LeadPurpose } from '@/lib/report-schema';
import type { WorkloadEstimate } from '@/lib/cost-engine/calculate';
import type { WorkloadLine } from '@/types/workload';
import MeterlineCta from './meterline-cta';
import PriceAlertSignup from './price-alert-signup';

const titles: Record<LeadPurpose, string> = {
  report_email: 'Save and share your report',
  meterline: 'Request a Meterline call',
  price_alert: 'Sign up for price updates',
};
const responseSchema = z.object({ id: reportIdSchema, url: z.url({ protocol: /^https?$/ }), emailSent: z.boolean() });

function CaptureForm({ purpose, lines, onBusyChange }: {
  purpose: LeadPurpose; lines: WorkloadLine[]; onBusyChange?: (busy: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<z.infer<typeof responseSchema> | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const optional = (name: string) => String(form.get(name) ?? '').trim() || undefined;
    try {
      const response = await fetch('/api/reports', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lines, purpose, email: String(form.get('email') ?? '').trim(),
          companyName: optional('company'), role: optional('role'), spendBand: optional('spend') }),
        signal: AbortSignal.timeout(30_000),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data?.message === 'string' ? data.message : 'Could not save the report. Try again.');
        return;
      }
      setSaved(responseSchema.parse(data));
    } catch {
      setError('Could not save the report. Try again.');
    } finally {
      pending.current = false;
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return saved ? <div role="status">
      <p>{saved.emailSent ? 'Report saved and email accepted for delivery.' : 'Report saved. Email delivery is currently unavailable.'}</p>
      <p>Your public link is ready to share.</p>
      <label>Report URL<input value={saved.url} readOnly onFocus={event => event.currentTarget.select()} /></label>
      <a className="share-link" href={saved.url}>Open shareable report</a>
    </div> : <form className="report-capture-form" onSubmit={submit}>
      <p>Anyone with the report link can see models, volumes and savings. Your contact details stay private.</p>
      {purpose === 'price_alert' && <p>By submitting, you agree to receive price updates for this workload.</p>}
      {purpose === 'meterline' && <p>By submitting, you request contact about a Meterline call.</p>}
      <label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@company.com" /></label>
      <label>Company (optional)<input name="company" autoComplete="organization" maxLength={120} placeholder="Company name" /></label>
      <label>Role (optional)<input name="role" autoComplete="organization-title" maxLength={120} placeholder="Engineering lead" /></label>
      <label>Monthly LLM spend (optional)<select name="spend" defaultValue=""><option value="">Select a range</option>
        {spendBands.map(band => <option key={band}>{band}</option>)}</select></label>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save report and email link'}</button>
    </form>;
}

function CaptureDialog({ purpose, lines, onClose }: { purpose: LeadPurpose; lines: WorkloadLine[]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const element = dialog.current!;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      if (element.open) element.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);
  return <dialog ref={dialog} className="capture-dialog" aria-labelledby="capture-title" onCancel={event => {
    event.preventDefault();
    if (!busy) onClose();
  }}><div className="section-heading"><h2 id="capture-title">{titles[purpose]}</h2><button type="button" disabled={busy} onClick={onClose} aria-label="Close dialog">Close</button></div><CaptureForm purpose={purpose} lines={lines} onBusyChange={setBusy} /></dialog>;
}

export default function LeadCapture({ lines, estimate }: { lines: WorkloadLine[]; estimate: WorkloadEstimate }) {
  const [purpose, setPurpose] = useState<LeadPurpose | null>(null);
  const [savingReport, setSavingReport] = useState(false);
  return <section data-scroll-reveal className="results-card" aria-label="Save and share">
    <h3>Save this report</h3>
    <p>Save a shareable report link and receive it by email when delivery is available.</p>
    <div hidden={Boolean(purpose)}><CaptureForm purpose="report_email" lines={lines} onBusyChange={setSavingReport} /></div>
    {eligiblePurpose('meterline', estimate.monthlySavingsUsd, estimate.monthlySavingsBeforeCommitmentUsd) &&
      <MeterlineCta disabled={savingReport} onSelect={() => setPurpose('meterline')} />}
    {eligiblePurpose('price_alert', estimate.monthlySavingsUsd, estimate.monthlySavingsBeforeCommitmentUsd) &&
      <PriceAlertSignup disabled={savingReport} onSelect={() => setPurpose('price_alert')} />}
    {purpose && <CaptureDialog purpose={purpose} lines={lines} onClose={() => setPurpose(null)} />}
  </section>;
}
