'use client';

import Link from 'next/link';
import { lazy, Suspense, useSyncExternalStore } from 'react';
import { hasWorkloadDraft } from '@/lib/workload-storage-key';

const subscribe = () => () => {};
const Dashboard = lazy(() => import('./populated-results'));

export default function ResultsDashboard() {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  if (!ready) return <p role="status">Loading your estimate…</p>;
  if (!hasWorkloadDraft()) return <section data-scroll-reveal className="results-card"><h2>No confirmed workload yet</h2><p>Return to the calculator and confirm each line before viewing results.</p><Link prefetch={false} className="hero-action" href="/calculator">Back to calculator</Link></section>;
  return <Suspense fallback={<p role="status">Loading your estimate…</p>}><Dashboard /></Suspense>;
}
