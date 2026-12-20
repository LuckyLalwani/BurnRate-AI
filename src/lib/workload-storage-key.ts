export const storageKey = 'burnrate.workload.v1';

import type { Draft } from './workload-draft';

let sessionDraft: Draft[] | undefined;
export function getSessionDraft() { return sessionDraft; }
export function setSessionDraft(lines: Draft[] | undefined) { sessionDraft = lines; }

export function persistDraft(lines: Draft[]) {
  setSessionDraft(lines);
  localStorage.setItem(storageKey, JSON.stringify(lines));
  setSessionDraft(undefined);
}

export function hasWorkloadDraft() {
  if (sessionDraft) return sessionDraft.length > 0;
  try {
    const raw = localStorage.getItem(storageKey);
    return Boolean(raw && raw !== '[]');
  } catch { return false; }
}
