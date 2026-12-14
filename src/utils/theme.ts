import { useEffect, useState, useCallback } from 'react';

export type AppTheme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'optispace_theme_v1';
const THEME_EVENT = 'optispace-theme-change';

export function getStoredTheme(): AppTheme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    // Ignore storage access errors in sandboxed iframes
  }
  return 'dark';
}

export function applyThemeToDocument(theme: AppTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
    root.style.colorScheme = 'light';
  }
}

export function setGlobalTheme(theme: AppTheme): void {
  applyThemeToDocument(theme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<AppTheme>(THEME_EVENT, { detail: theme }));
  }
}

export function useAppTheme(): {
  theme: AppTheme;
  isLight: boolean;
  setTheme: (next: AppTheme) => void;
  toggleTheme: () => void;
} {
  const [theme, setThemeState] = useState<AppTheme>(() => {
    const initial = getStoredTheme();
    applyThemeToDocument(initial);
    return initial;
  });

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<AppTheme>).detail;
      if (detail === 'dark' || detail === 'light') {
        setThemeState(detail);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        applyThemeToDocument(e.newValue);
        setThemeState(e.newValue);
      }
    };
    window.addEventListener(THEME_EVENT, onThemeChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(THEME_EVENT, onThemeChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setTheme = useCallback((next: AppTheme) => {
    setThemeState(next);
    setGlobalTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: AppTheme = prev === 'dark' ? 'light' : 'dark';
      setGlobalTheme(next);
      return next;
    });
  }, []);

  return {
    theme,
    isLight: theme === 'light',
    setTheme,
    toggleTheme,
  };
}
