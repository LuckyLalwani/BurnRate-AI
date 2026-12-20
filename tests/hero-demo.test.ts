// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import HeroDemo from '@/components/hero-demo';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import { sampleWorkload } from '@/lib/sample-workload';
import { storageKey, newLine } from '@/lib/workload-draft';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

afterEach(() => { cleanup(); localStorage.clear(); push.mockClear(); });
const clickTab = (name: string) => fireEvent.click(screen.getByRole('tab', { name }));
const panel = () => within(screen.getByRole('tabpanel'));

test('demo shares workload, models and assumption state and recalculates through the engine', async () => {
  render(createElement(HeroDemo, { initialEstimate: calculateWorkload({ lines: [sampleWorkload] }) }));
  expect(panel().getByText('$1,250.00')).toBeTruthy();
  clickTab('Workloads');
  fireEvent.change(await panel().findByLabelText('Monthly requests'), { target: { value: '250000' } });
  clickTab('Overview');
  expect(panel().getByText('$2,500.00')).toBeTruthy();
  clickTab('Assumptions');
  fireEvent.click(panel().getByLabelText('Allow model substitution'));
  fireEvent.change(panel().getByLabelText('Demo batchable requests'), { target: { value: '0' } });
  clickTab('Overview');
  expect(panel().getAllByText('$0.00').length).toBeGreaterThan(0);
  clickTab('Models');
  fireEvent.change(panel().getByLabelText('Current model'), { target: { value: 'openai:gpt-6-luna' } });
  clickTab('Overview');
  expect(panel().getAllByText('$50.00').length).toBeGreaterThan(0);
  clickTab('Workloads');
  expect((panel().getByLabelText('Monthly requests') as HTMLInputElement).value).toBe('250000');
});

test('demo tabs support keyboard navigation and preserve focus', () => {
  render(createElement(HeroDemo, { initialEstimate: calculateWorkload({ lines: [sampleWorkload] }) }));
  const overview = screen.getByRole('tab', { name: 'Overview' });
  overview.focus();
  fireEvent.keyDown(overview, { key: 'ArrowRight' });
  const workloads = screen.getByRole('tab', { name: 'Workloads' });
  expect(workloads.getAttribute('aria-selected')).toBe('true');
  expect(document.activeElement).toBe(workloads);
  fireEvent.keyDown(workloads, { key: 'End' });
  expect(screen.getByRole('tab', { name: 'Assumptions' }).getAttribute('aria-selected')).toBe('true');
});

test('demo transfers a configured sample into calculator without replacing existing drafts', async () => {
  const existing = newLine();
  localStorage.setItem(storageKey, JSON.stringify([existing]));
  render(createElement(HeroDemo, { initialEstimate: calculateWorkload({ lines: [sampleWorkload] }) }));
  clickTab('Workloads');
  fireEvent.change(await panel().findByLabelText('Monthly requests'), { target: { value: '10000' } });
  fireEvent.click(panel().getByRole('button', { name: /Analyse my own workload/ }));
  await waitFor(() => expect(push).toHaveBeenCalledWith('/calculator'));
  const saved = JSON.parse(localStorage.getItem(storageKey)!);
  expect(saved[0]).toEqual(existing);
  expect(saved[1]).toMatchObject({ requestsPerMonth: '10000', taskType: 'rag-qa', modelId: sampleWorkload.model.modelId, confirmed: false });
});

test('demo optimization policy keeps standard defaults and can disable model replacement and routing', () => {
  const workload = { lines: [{ ...sampleWorkload, taskType: 'chat' as const, qualityRequirement: 'good-enough-is-fine' as const }] };
  const baseline = calculateWorkload(workload);
  const disabled = calculateWorkload(workload, { modelSubstitution: false, routing: false });
  expect(disabled.monthlySavingsByLeverUsd.downgrade).toBe(0);
  expect(disabled.monthlySavingsByLeverUsd.routing).toBe(0);
  expect(disabled.monthlyCostBeforeCommitmentUsd).toBeGreaterThanOrEqual(baseline.monthlyCostBeforeCommitmentUsd);
  expect(calculateWorkload(workload, { modelSubstitution: true, routing: true })).toEqual(baseline);
});
