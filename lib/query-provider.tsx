'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { isApiError } from '@/lib/api-client';
import {
  applyThemeForScope,
  clearPublicThemeStorage,
  getDefaultThemeForScope,
  readStoredThemeForScope,
  resolveThemeScope,
} from '@/lib/theme';

/**
 * Preset durasi kesegaran cache TanStack Query.
 * `PRESIGNED_MEDIA` dibuat singkat agar URL media sementara tetap valid.
 */
export const QUERY_STALE_TIME = {
  PUBLIC: 60 * 1000,
  PRESIGNED_MEDIA: 45 * 1000,
  ADMIN: 30 * 1000,
} as const;

export const QUERY_GC_TIME = {
  DEFAULT: 5 * 60 * 1000,
  PRESIGNED_MEDIA: 3 * 60 * 1000,
} as const;

function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) {
    return false;
  }
  if (isApiError(error)) {
    const nonRetryable = [400, 401, 403, 404, 405, 409, 422];
    if (nonRetryable.includes(error.status)) {
      return false;
    }
  }
  return true;
}

function ThemeRouteSync() {
  const pathname = usePathname();

  useEffect(() => {
    const scope = resolveThemeScope(pathname);
    if (scope === 'public') {
      clearPublicThemeStorage();
      if (document.documentElement.dataset.themeScope === 'public') {
        return;
      }
      applyThemeForScope('public', getDefaultThemeForScope('public'), false);
      return;
    }

    const mode = readStoredThemeForScope(scope);
    applyThemeForScope(scope, mode, false);
  }, [pathname]);

  return null;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: QUERY_STALE_TIME.PUBLIC,
            gcTime: QUERY_GC_TIME.DEFAULT,
            retry: shouldRetryQuery,
            refetchOnWindowFocus: false,
          },
          mutations: {
            retry: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeRouteSync />
      {children}
    </QueryClientProvider>
  );
}
