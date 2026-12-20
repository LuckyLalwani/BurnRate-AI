// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import WorkloadEditor from '@/components/workload-line-editor';
import ResultsBreakdown from '@/components/results-breakdown';
import ResultsDashboard from '@/components/results-dashboard';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import { newLine, storageKey } from '@/lib/workload-draft';
import type { WorkloadLine } from '@/types/workload';

afterEach(() => { cleanup(); localStorage.clear(); });

const workloadLine: WorkloadLine = {
  id: 'test', model: { provider: 'mistral', modelId: 'mistral-small-2603' },
  requestsPerMonth: 1000, averageInputTokensPerRequest: 2000, averageOutputTokensPerRequest: 1000,
  taskType: 'summarisation', qualityRequirement: 'good-enough-is-fine',
  repeatedPrefixShare: 0, batchEligibleShare: 0,
};

function saveDraft(confirmed: boolean, requests = '1000') {
  const draft = { ...newLine(), provider: workloadLine.model.provider, modelId: workloadLine.model.modelId,
    taskType: workloadLine.taskType, requestsPerMonth: requests,
    averageInputTokensPerRequest: '2000', averageOutputTokensPerRequest: '1000', confirmed };
  localStorage.setItem(storageKey, JSON.stringify([draft]));
}

test('results link is available only after every line is confirmed and disappears after edits', async () => {
  saveDraft(false);
  render(createElement(WorkloadEditor));
  expect(screen.queryByRole('link', { name: /See my savings/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Confirm line' }));
  expect(screen.getByRole('link', { name: /See my savings/ }).getAttribute('href')).toBe('/results');
  expect(screen.queryByRole('region', { name: 'Your savings estimate' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Add line manually' }));
  expect(screen.queryByRole('link', { name: /See my savings/ })).toBeNull();
  fireEvent.click(within(screen.getByRole('group', { name: 'Line 2' })).getByRole('button', { name: 'Remove line' }));
  expect(screen.getByRole('link', { name: /See my savings/ })).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Requests per month'), { target: { value: '2000' } });
  expect(screen.queryByRole('link', { name: /See my savings/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Confirm line' }));
  cleanup();
  render(createElement(ResultsDashboard));
  expect(within(await screen.findByRole('region', { name: 'Your savings estimate' })).getAllByText('$1.80').length).toBeGreaterThan(0);
  const ratings = screen.getByText('All catalog model ratings for this task');
  expect(screen.queryByRole('region', { name: 'All model quality ratings' })).toBeNull();
  fireEvent.click(ratings);
  const catalog = await screen.findByRole('region', { name: 'All model quality ratings' });
  expect(within(catalog).getAllByRole('row')).toHaveLength(19);
  expect(within(catalog).getAllByRole('link', { name: 'Source' })).toHaveLength(18);
});

test('dedicated results restores valid confirmed drafts and rejects invalid persisted drafts', async () => {
  saveDraft(true);
  render(createElement(ResultsDashboard));
  expect(await screen.findByRole('region', { name: 'Your savings estimate' })).toBeTruthy();
  cleanup();
  saveDraft(true, '-1');
  render(createElement(ResultsDashboard));
  expect(screen.queryByRole('region', { name: 'Your savings estimate' })).toBeNull();
  expect((await screen.findByRole('link', { name: 'Back to calculator' })).getAttribute('href')).toBe('/calculator');
});

test('renders every engine total, line, lever and top model comparison including source links', () => {
  const estimate = calculateWorkload({ lines: [workloadLine, { ...workloadLine, id: 'second', requestsPerMonth: 2000 }] });
  const money = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  render(createElement(ResultsBreakdown, { estimate }));
  const summary = within(document.querySelector('.report-summary') as HTMLElement);
  for (const [label, amount] of [
    ['Current monthly spend', estimate.currentMonthlyCostUsd],
    ['Self-serve optimized spend', estimate.monthlyCostBeforeCommitmentUsd],
    ['Independent monthly savings', estimate.monthlySavingsBeforeCommitmentUsd],
  ] as const) expect(summary.getByText(label).nextElementSibling?.textContent).toBe(`${money(amount)}/mo`);
  const offer = within(screen.getByRole('region', { name: 'Optional Meterline offer estimate' }));
  for (const [label, amount] of [
    ['Optimized monthly spend', estimate.optimizedMonthlyCostUsd],
    ['Total monthly savings', estimate.monthlySavingsUsd],
    ['Annual savings', estimate.annualSavingsUsd],
  ] as const) expect(offer.getByText(label).nextElementSibling?.textContent).toBe(money(amount));
  expect(screen.getAllByRole('article')).toHaveLength(2);
  const first = within(screen.getAllByRole('article')[0]);
  expect(first.getByText(estimate.lines[0].recommendation.reason)).toBeTruthy();
  expect(first.getAllByRole('link')).toHaveLength(3);
  for (const option of estimate.lines[0].modelOptions) {
    expect(first.getByRole('link', { name: 'Quality evidence for ' + option.name }).getAttribute('href')).toBe(option.qualitySource);
    expect(first.getByText(option.tradeOff)).toBeTruthy();
  }
  const chart = within(screen.getByRole('region', { name: 'Where your savings come from' }));
  const values = Object.values(estimate.monthlySavingsByLeverUsd);
  expect(chart.getAllByRole('listitem').map(item => item.querySelector('strong')?.textContent)).toEqual(values.map(money));
});

test('zero-volume workloads show honest zero savings and valid zero-width chart bars', () => {
  const estimate = calculateWorkload({ lines: [{ ...workloadLine, requestsPerMonth: 0 }] });
  const view = render(createElement(ResultsBreakdown, { estimate }));
  expect(screen.getByText('Annual savings').nextElementSibling?.textContent).toBe('$0.00');
  expect(screen.getByText(/Estimated independent savings are under/)).toBeTruthy();
  expect(Array.from(view.container.querySelectorAll<HTMLElement>('.bar')).map(bar => bar.style.width)).toEqual(Array(5).fill('0%'));
});
