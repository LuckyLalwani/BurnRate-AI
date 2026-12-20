'use client';

import { useSyncExternalStore } from 'react';
import { applyTheme, normalizeTheme, THEME_KEY, type ThemePreference } from '@/lib/theme';

const changeEvent = 'burnrate-theme-change';

function subscribe(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === THEME_KEY || event.key === null) {
      applyTheme(normalizeTheme(event.newValue));
      listener();
    }
  }
  window.addEventListener(changeEvent, listener);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(changeEvent, listener);
    window.removeEventListener('storage', onStorage);
  };
}

const getTheme = () => normalizeTheme(document.documentElement.dataset.theme);
const getServerTheme = (): ThemePreference => 'system';

export default function ThemeControl({ mobile = false }: { mobile?: boolean }) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  function changeTheme(value: string) {
    const next = normalizeTheme(value);
    applyTheme(next);
    try {
      if (next === 'system') localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch { /* Appearance still applies in the current document. */ }
    window.dispatchEvent(new Event(changeEvent));
  }

  return <label className={`theme-control ${mobile ? 'mobile-theme' : 'desktop-theme'}`}>
    <span className={mobile ? undefined : 'sr-only'}>Appearance</span>
    <select value={theme} onChange={event => changeTheme(event.target.value)}>
      <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
    </select>
  </label>;
}
