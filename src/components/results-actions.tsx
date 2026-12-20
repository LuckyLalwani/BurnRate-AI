'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { persistDraft } from '@/lib/workload-storage-key';

export default function ResultsActions() {
  const router = useRouter();
  function startOver() {
    if (!window.confirm('Clear the current workload and start over?')) return;
    try { persistDraft([]); } catch { /* The in-memory draft is already cleared. */ }
    router.push('/calculator');
  }
  return <div className="results-actions"><Link prefetch={false} className="hero-secondary" href="/calculator">← Edit workload</Link><button className="primary" type="button" onClick={startOver}>↻ Start over</button></div>;
}
