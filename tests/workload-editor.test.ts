// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import WorkloadEditor from '@/components/workload-line-editor';
import { storageKey } from '@/lib/workload-draft';

afterEach(() => { cleanup(); localStorage.clear(); vi.unstubAllGlobals(); });
function mount() { return render(createElement(WorkloadEditor)); }
function click(name: string) { fireEvent.click(screen.getByRole('button', { name })); }
function enter(name: string, value: string) { fireEvent.change(screen.getByLabelText(name), { target: { value } }); }
function extract() { enter('Describe your workload', 'our support bot'); click('Extract workload lines'); }

test('manual lines validate, persist through remount, and can be removed independently', () => {
  const api = vi.fn();
  vi.stubGlobal('fetch', api);
  const view = mount();
  click('Add line manually');
  click('Confirm line');
  expect(screen.getByRole('alert').textContent).toContain('Requests per month');
  enter('Requests per month', '100');
  enter('Average input tokens per request', '40');
  enter('Average output tokens per request', '8');
  enter('Provider', 'deepseek');
  click('Confirm line');
  click('Add line manually');
  view.unmount();
  mount();
  const first = within(screen.getByRole('group', { name: 'Line 1' }));
  expect((first.getByLabelText('Provider') as HTMLSelectElement).value).toBe('deepseek');
  expect((first.getByLabelText('Requests per month') as HTMLInputElement).value).toBe('100');
  expect(first.getByRole('button', { name: 'Confirmed' })).toBeTruthy();
  fireEvent.click(first.getByRole('button', { name: 'Remove line' }));
  expect(screen.getAllByRole('group')).toHaveLength(1);
  expect(api).not.toHaveBeenCalled();
});

test('extracted lines append to manual edits and expose estimates until edited or confirmed', async () => {
  const line = { id: '1', model: { provider: 'openai', modelId: 'gpt-6-luna' }, requestsPerMonth: 30,
    averageInputTokensPerRequest: 20, averageOutputTokensPerRequest: 5, taskType: 'chat',
    qualityRequirement: 'good-enough-is-fine', repeatedPrefixShare: 0, batchEligibleShare: 0,
    inferredFields: ['requestsPerMonth', 'batchEligibleShare'] };
  const api = vi.fn().mockResolvedValue(Response.json({ mode: 'review', lines: [line, { ...line, id: '2' }] }));
  vi.stubGlobal('fetch', api);
  mount(); click('Add line manually'); enter('Requests per month', '17'); extract();
  await screen.findByRole('group', { name: 'Line 3' });
  expect(api).toHaveBeenCalledWith('/api/intake', expect.objectContaining({ method: 'POST', body: '{"description":"our support bot"}' }));
  const second = within(screen.getByRole('group', { name: 'Line 2' }));
  fireEvent.change(second.getByLabelText('Requests per month Inferred'), { target: { value: '32' } });
  expect(second.getAllByText('Inferred')).toHaveLength(1);
  fireEvent.click(second.getByRole('button', { name: 'Confirm line' }));
  expect(second.queryByText('Inferred')).toBeNull();
  expect(JSON.parse(localStorage.getItem(storageKey)!)[0].requestsPerMonth).toBe('17');
});

test.each(['manual', 'offline', 'invalid'])('%s intake failure preserves existing lines and allows manual entry', async kind => {
  const api = vi.fn();
  if (kind === 'offline') api.mockRejectedValue(new Error('offline'));
  else api.mockResolvedValue(Response.json(kind === 'manual' ? { mode: 'manual', message: 'Enter manually.' } :
    { mode: 'review', lines: [{}] }, { status: kind === 'manual' ? 429 : 200 }));
  vi.stubGlobal('fetch', api);
  mount(); click('Add line manually'); enter('Requests per month', '25'); extract();
  await screen.findByText(/Enter manually\.|Automatic intake is unavailable/);
  expect((screen.getByLabelText('Requests per month') as HTMLInputElement).value).toBe('25');
  click('Add line manually');
  expect(screen.getAllByRole('group')).toHaveLength(2);
});
