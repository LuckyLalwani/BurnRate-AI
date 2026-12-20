'use client';

import { useRef, useState, type ComponentType } from 'react';
import type { WorkloadLine } from '@/types/workload';

type Props = { taskType: WorkloadLine['taskType'] };

export default function CatalogRatings({ taskType }: Props) {
  const [Table, setTable] = useState<ComponentType<Props> | null>(null);
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);

  async function loadTable() {
    if (Table || loading.current) return;
    loading.current = true;
    setFailed(false);
    try {
      const ratings = await import('./catalog-ratings-table');
      setTable(() => ratings.default);
    } catch {
      setFailed(true);
    } finally {
      loading.current = false;
    }
  }

  return <details className="catalog-ratings" onToggle={event => { if (event.currentTarget.open) void loadTable(); }}>
    <summary>All catalog model ratings for this task</summary>
    {Table ? <Table taskType={taskType} /> : failed ? <button type="button" onClick={() => void loadTable()}>Retry loading ratings</button> : <p role="status">Loading model ratings…</p>}
  </details>;
}
