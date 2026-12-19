// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import CalculatorEntry from '@/components/calculator-entry';
import { storageKey } from '@/lib/workload-storage-key';

afterEach(() => { cleanup(); localStorage.clear(); history.replaceState(null, '', '/'); });

test('opens the deferred calculator through the hero CTA', async () => {
  render(createElement(CalculatorEntry));
  expect(screen.queryByRole('button', { name: 'Add line manually' })).toBeNull();
  fireEvent.click(screen.getByRole('link', { name: /Estimate my savings/ }));
  expect(await screen.findByRole('button', { name: 'Add line manually' }, { timeout: 5000 })).toBeTruthy();
});

test('automatically restores the editor when a saved browser draft exists', async () => {
  localStorage.setItem(storageKey, JSON.stringify([{ id: 'invalid saved draft' }]));
  render(createElement(CalculatorEntry));
  expect(await screen.findByRole('button', { name: 'Add line manually' }, { timeout: 5000 })).toBeTruthy();
  expect(screen.getByText('The saved draft could not be loaded.')).toBeTruthy();
});
