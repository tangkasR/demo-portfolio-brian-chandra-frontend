export type ThemeMode = 'light' | 'dark';
export type ThemeScope = 'public' | 'admin';

export const PUBLIC_THEME_STORAGE_KEY = 'pbc_theme_public';
export const ADMIN_THEME_STORAGE_KEY = 'pbc_theme_admin';
export const THEME_EVENT = 'pbc-theme-change';

export function resolveThemeScope(pathname?: string | null): ThemeScope {
  if (!pathname) {
    return 'public';
  }
  if (pathname === '/pbc-login' || pathname.startsWith('/dashboard')) {
    return 'admin';
  }
  return 'public';
}

export function getDefaultThemeForScope(scope: ThemeScope): ThemeMode {
  return scope === 'admin' ? 'light' : 'dark';
}

export function getStorageKeyForScope(scope: ThemeScope): string {
  return scope === 'admin' ? ADMIN_THEME_STORAGE_KEY : PUBLIC_THEME_STORAGE_KEY;
}

export function clearPublicThemeStorage(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    localStorage.removeItem(PUBLIC_THEME_STORAGE_KEY);
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi browser.
  }
}

export function readStoredThemeForScope(scope: ThemeScope): ThemeMode {
  if (scope === 'public') {
    return getDefaultThemeForScope('public');
  }
  if (typeof window === 'undefined') {
    return getDefaultThemeForScope(scope);
  }
  try {
    const raw = localStorage.getItem(getStorageKeyForScope(scope));
    if (raw === 'light' || raw === 'dark') {
      return raw;
    }
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi browser.
  }
  return getDefaultThemeForScope(scope);
}

export function readDomThemeForScope(scope: ThemeScope): ThemeMode {
  if (typeof document === 'undefined') {
    return getDefaultThemeForScope(scope);
  }
  const root = document.documentElement;
  if (root.dataset.themeScope === scope) {
    return root.classList.contains('dark') ? 'dark' : 'light';
  }
  return readStoredThemeForScope(scope);
}

export function applyThemeForScope(
  scope: ThemeScope,
  mode: ThemeMode,
  persist = true,
): void {
  if (typeof document === 'undefined') {
    return;
  }

  const root = document.documentElement;
  root.dataset.themeScope = scope;
  root.classList.toggle('dark', mode === 'dark');

  if (scope === 'public') {
    clearPublicThemeStorage();
  } else if (persist) {
    try {
      localStorage.setItem(getStorageKeyForScope(scope), mode);
    } catch {
      // Abaikan jika penyimpanan lokal dibatasi browser.
    }
  }

  window.dispatchEvent(new Event(THEME_EVENT));
}
