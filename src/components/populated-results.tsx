'use client';

import Link from 'next/link';
import { useState } from 'react';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import { confirmedWorkload, restoreDraft } from '@/lib/workload-draft';
import ResultsBreakdown from './results-breakdown';
import LeadCapture from './lead-capture-modal';

export default function PopulatedResults() {
  const [draft] = useState(restoreDraft);
  const lines = confirmedWorkload(draft.lines);
  if (!lines) return <section data-scroll-reveal className="results-card"><h2>No confirmed workload yet</h2><p>Return to the calculator and confirm each line before viewing results.</p><Link prefetch={false} className="hero-action" href="/calculator">Back to calculator</Link></section>;
  const estimate = calculateWorkload({ lines });
  return <><ResultsBreakdown estimate={estimate} workloadLines={lines} /><LeadCapture lines={lines} estimate={estimate} /></>;
}
