// @vitest-environment jsdom
import { createElement } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import LeadCapture from '@/components/lead-capture-modal';
import { calculateWorkload } from '@/lib/cost-engine/calculate';
import type { WorkloadLine } from '@/types/workload';

const line: WorkloadLine = { id: '1', model: { provider: 'openai', modelId: 'gpt-6.3-astra' },
  requestsPerMonth: 1, averageInputTokensPerRequest: 1000, averageOutputTokensPerRequest: 1000,
  taskType: 'chat', qualityRequirement: 'cheapest-that-works', repeatedPrefixShare: 0, batchEligibleShare: 0 };
function mount(requests: number) {
  const lines = [{ ...line, requestsPerMonth: requests }];
  return render(createElement(LeadCapture, { lines, estimate: calculateWorkload({ lines }) }));
}
// jsdom does not implement native dialog methods; browsers provide focus trapping.
HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

test('shows low-savings price alert and high-savings call only for qualifying workloads', () => {
  const low = mount(1);
  expect(screen.getByRole('button', { name: /Tell me when prices drop/ })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Request a Meterline call/ })).toBeNull();
  low.unmount();
  mount(1_000_000);
  expect(screen.getByRole('button', { name: /Request a Meterline call/ })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Tell me when prices drop/ })).toBeNull();
});

test('consented email submit exposes saved link even when delivery fails', async () => {
  const id = '8cae57f3-0e78-4c5c-84fc-bf197ff30766';
  const url = 'https://burnrate.example/report/' + id;
  const api = vi.fn().mockResolvedValue(Response.json({ id, url, emailSent: false }, { status: 201 }));
  vi.stubGlobal('fetch', api);
  mount(1);
  fireEvent.click(screen.getByRole('button', { name: /Tell me when prices drop/ }));
  const dialog = within(screen.getByRole('dialog'));
  fireEvent.change(dialog.getByLabelText('Email'), { target: { value: 'person@example.com' } });
  fireEvent.click(dialog.getByRole('button', { name: 'Save report and email link' }));
  expect(await screen.findByRole('link', { name: 'Open shareable report' })).toBeTruthy();
  expect(screen.getByText(/Email delivery is currently unavailable/)).toBeTruthy();
  const body = JSON.parse(api.mock.calls[0][1].body);
  expect(body).toMatchObject({ purpose: 'price_alert', email: 'person@example.com' });
  expect(body).not.toHaveProperty('estimate');
});

test('inline save form submits the report-email purpose without opening a dialog', async () => {
  const id = '8cae57f3-0e78-4c5c-84fc-bf197ff30766';
  const api = vi.fn().mockResolvedValue(Response.json({ id, url: `https://burnrate.example/report/${id}`, emailSent: true }, { status: 201 }));
  vi.stubGlobal('fetch', api);
  mount(1);
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'person@example.com' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save report and email link' }));
  expect(await screen.findByRole('link', { name: 'Open shareable report' })).toBeTruthy();
  expect(JSON.parse(api.mock.calls[0][1].body)).toMatchObject({ purpose: 'report_email', email: 'person@example.com' });
});
