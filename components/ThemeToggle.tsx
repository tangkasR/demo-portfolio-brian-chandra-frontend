'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import {
  THEME_EVENT,
  applyThemeForScope,
  getDefaultThemeForScope,
  getStorageKeyForScope,
  readDomThemeForScope,
  resolveThemeScope,
  type ThemeMode,
} from '@/lib/theme';

function subscribeTheme(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    const currentScope = resolveThemeScope(window.location.pathname);
    if (event.key === getStorageKeyForScope(currentScope)) {
      const next: ThemeMode =
        event.newValue === 'light' || event.newValue === 'dark'
          ? event.newValue
          : getDefaultThemeForScope(currentScope);
      applyThemeForScope(currentScope, next, false);
    }
  };

  window.addEventListener(THEME_EVENT, onStoreChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(THEME_EVENT, onStoreChange);
    window.removeEventListener('storage', handleStorage);
  };
}

export interface ThemeToggleProps {
  variant?: 'icon' | 'pill';
  className?: string;
}

export function ThemeToggle({
  variant = 'pill',
  className = '',
}: ThemeToggleProps) {
  const pathname = usePathname();
  const scope = resolveThemeScope(pathname);

  const getClientSnapshot = useCallback(
    () => readDomThemeForScope(scope),
    [scope],
  );
  const getServerSnapshot = useCallback(
    () => getDefaultThemeForScope(scope),
    [scope],
  );

  const theme = useSyncExternalStore<ThemeMode>(
    subscribeTheme,
    getClientSnapshot,
    getServerSnapshot,
  );

  const isDark = theme === 'dark';
  const nextTheme: ThemeMode = isDark ? 'light' : 'dark';
  const ariaLabel = isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap';

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={() => applyThemeForScope(scope, nextTheme, true)}
        aria-label={ariaLabel}
        aria-pressed={isDark}
        title={ariaLabel}
        className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink-muted transition-colors duration-150 hover:border-border-strong hover:bg-surface-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
      >
        {isDark ? (
          <Sun className="h-4 w-4 text-accent" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-primary-ink" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => applyThemeForScope(scope, nextTheme, true)}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      className={`inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors duration-150 hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span>Mode Terang</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-primary-ink" aria-hidden="true" />
          <span>Mode Gelap</span>
        </>
      )}
    </button>
  );
}
