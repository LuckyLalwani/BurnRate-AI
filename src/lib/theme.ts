export const THEME_KEY = 'burnrate.theme';
export type ThemePreference = 'system' | 'light' | 'dark';

export function normalizeTheme(value: unknown): ThemePreference {
  return value === 'light' || value === 'dark' ? value : 'system';
}

let transitionReset: ReturnType<typeof setTimeout>;

export function applyTheme(theme: ThemePreference) {
  const root = document.documentElement;
  // Change foreground and background together so theme switches never cross-fade through low contrast.
  root.dataset.themeChanging = '';
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
  clearTimeout(transitionReset);
  transitionReset = setTimeout(() => { delete root.dataset.themeChanging; }, 100);
}

// Apply an explicit saved preference before the first paint. System mode is CSS-driven.
export const themeInitialization = `(()=>{try{const t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}})()`;
