'use client';

import { useRef, useState, type FormEvent } from 'react';
import { intakeSchema, type IntakeWorkload } from '@/lib/llm/intake-schema';

export default function IntakeBox({ onExtract }: { onExtract: (data: IntakeWorkload) => void }) {
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending.current || !description.trim()) return;
    pending.current = true;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/intake', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: description.trim() }), signal: AbortSignal.timeout(25_000),
      });
      const result = await response.json();
      if (!response.ok || result?.mode !== 'review') {
        setMessage(result?.mode === 'manual' && typeof result.message === 'string'
          ? result.message : 'Automatic intake is unavailable. Add a line manually below.');
        return;
      }
      const data = intakeSchema.parse({ lines: result.lines });
      onExtract(data);
      setMessage('Lines added. Check each inferred value before confirming.');
    } catch {
      setMessage('Automatic intake is unavailable. Add a line manually below.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return <form data-scroll-reveal className="intake" onSubmit={submit}>
    <label htmlFor="description">Describe your workload</label>
    <textarea id="description" maxLength={4000} value={description} onChange={e => setDescription(e.target.value)}
      placeholder="We run a support bot on GPT models, about 40k chats a month, with a long shared system prompt." />
    <button className="primary" disabled={busy || !description.trim()}>{busy ? 'Extracting…' : 'Extract workload lines'}</button>
    <p role="status">{message}</p>
  </form>;
}
