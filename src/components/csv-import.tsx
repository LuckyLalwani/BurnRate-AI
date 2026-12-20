'use client';

import { useState, type ChangeEvent } from 'react';
import type { Draft } from '@/lib/workload-draft';

export default function CsvImport({ onImport }: { onImport: (lines: Draft[]) => void }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true); setMessage(''); setError(false);
    try {
      const { importUsageCsv, maxCsvBytes } = await import('@/lib/usage-csv');
      if (!file.name.toLowerCase().endsWith('.csv') || file.size > maxCsvBytes) throw new Error('Choose a CSV file no larger than 1 MB.');
      const lines = importUsageCsv(await file.text());
      onImport(lines);
      setMessage(`${lines.length} workload ${lines.length === 1 ? 'line' : 'lines'} imported from ${file.name}. Review the inferred fields before confirming.`);
    } catch (reason) {
      setError(true); setMessage(reason instanceof Error ? reason.message : 'Could not import CSV.');
    } finally { setBusy(false); input.value = ''; }
  }
  return <section data-scroll-reveal className="csv-import" aria-labelledby="csv-heading"><div><h3 id="csv-heading">Import monthly usage</h3><p className="muted">CSV stays in your browser. Existing workloads are preserved.</p></div><label className="upload-button">{busy ? 'Reading CSV…' : 'Attach CSV'}<input type="file" accept=".csv,text/csv" disabled={busy} onChange={upload} aria-label="Attach usage CSV" /></label><p className="csv-help">Columns: <code>model, request_count, input_tokens, output_tokens</code>. Token counts are monthly totals. Optional <code>provider</code>. <a href="/usage-example.csv" download>Download sample CSV</a>.</p>{message && <p role={error ? 'alert' : 'status'}>{message}</p>}</section>;
}
