// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import LandingPage from '@/app/page';
import CalculatorPage from '@/app/calculator/page';
import PricingPage from '@/app/pricing/page';
import FAQPage from '@/app/faq/page';
import { MODEL_CATALOG } from '@/lib/cost-engine/pricing';
import { storageKey } from '@/lib/workload-storage-key';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

afterEach(() => { cleanup(); localStorage.clear(); });

test('landing links to dedicated routes without loading the editor', () => {
  render(createElement(LandingPage));
  expect(screen.getByRole('link', { name: /Check my AI bill/ }).getAttribute('href')).toBe('/calculator');
  expect(screen.getAllByRole('link', { name: 'Pricing' })[0].getAttribute('href')).toBe('/pricing');
  expect(screen.getByRole('link', { name: /View all FAQs/ }).getAttribute('href')).toBe('/faq');
  expect(screen.queryByRole('button', { name: 'Add line manually' })).toBeNull();
});

test('dedicated calculator automatically restores a saved browser draft', async () => {
  localStorage.setItem(storageKey, JSON.stringify([{ id: 'invalid saved draft' }]));
  render(createElement(CalculatorPage));
  expect(await screen.findByRole('button', { name: 'Add line manually' })).toBeTruthy();
  expect(screen.getByText('The saved draft could not be loaded.')).toBeTruthy();
});

test('pricing displays the free plan and each catalog model with its official source', () => {
  render(createElement(PricingPage));
  expect(screen.getByText('$0')).toBeTruthy();
  expect(screen.getAllByRole('link', { name: 'Official pricing' })).toHaveLength(MODEL_CATALOG.length);
  expect(screen.getByText(MODEL_CATALOG[0].name)).toBeTruthy();
});

test('FAQ provides privacy and accuracy answers on a dedicated page', () => {
  render(createElement(FAQPage));
  expect(screen.getByText('Is my data stored?')).toBeTruthy();
  expect(screen.getByText('How accurate is this?')).toBeTruthy();
});
