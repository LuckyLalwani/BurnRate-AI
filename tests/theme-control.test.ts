// @vitest-environment jsdom
import { createElement } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import ThemeControl from '@/components/theme-control';
import { applyTheme, THEME_KEY } from '@/lib/theme';

afterEach(() => { cleanup(); localStorage.clear(); applyTheme('system'); });

test('appearance defaults to system, persists explicit preferences and synchronizes controls', () => {
  render(createElement('div', null, createElement(ThemeControl), createElement(ThemeControl, { mobile: true })));
  const controls = screen.getAllByRole('combobox', { name: 'Appearance' }) as HTMLSelectElement[];
  expect(controls.map(control => control.value)).toEqual(['system', 'system']);
  expect(document.documentElement.dataset.theme).toBeUndefined();
  vi.useFakeTimers();
  fireEvent.change(controls[0], { target: { value: 'light' } });
  expect(document.documentElement.dataset.theme).toBe('light');
  expect(document.documentElement.hasAttribute('data-theme-changing')).toBe(true);
  vi.advanceTimersByTime(100);
  expect(document.documentElement.hasAttribute('data-theme-changing')).toBe(false);
  vi.useRealTimers();
  expect(localStorage.getItem(THEME_KEY)).toBe('light');
  expect(controls[1].value).toBe('light');
  act(() => window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY, newValue: 'dark' })));
  expect(controls.map(control => control.value)).toEqual(['dark', 'dark']);
  fireEvent.change(controls[1], { target: { value: 'system' } });
  expect(document.documentElement.dataset.theme).toBeUndefined();
  expect(localStorage.getItem(THEME_KEY)).toBeNull();
});
