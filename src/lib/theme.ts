export const THEME_KEY = 'burnrate.theme';
export type ThemePreference = 'system' | 'light' | 'dark';

export function normalizeTheme(value: unknown): ThemePreference {
  return value === 'light' || value === 'dark' ? value : 'system';
}

export function applyTheme(theme: ThemePreference) {
  if (theme === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

// Apply an explicit saved preference before the first paint. System mode is CSS-driven.
export const themeInitialization = `(()=>{try{const t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}})()`;
