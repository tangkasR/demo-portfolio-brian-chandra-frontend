'use client';

import { useQuery } from '@tanstack/react-query';
import { isApiError } from '@/lib/api-client';
import { QUERY_GC_TIME, QUERY_STALE_TIME } from '@/lib/query-provider';
import { fetchPublicProfile } from '@/modules/public/home/home.api';
import { fetchSharedPortfolio } from '@/modules/public/share/share.api';

export const publicShareKeys = {
  all: ['public', 'share'] as const,
  detail: (token: string) => [...publicShareKeys.all, token] as const,
  contact: () => [...publicShareKeys.all, 'contact'] as const,
};

const NON_RETRYABLE_SHARE_STATUSES = new Set([400, 401, 403, 404, 410, 422]);

export function useSharedPortfolioQuery(token: string) {
  const normalizedToken = token.trim();

  return useQuery({
    queryKey: publicShareKeys.detail(normalizedToken),
    queryFn: ({ signal }) => fetchSharedPortfolio(normalizedToken, signal),
    enabled: normalizedToken.length > 0,
    staleTime: QUERY_STALE_TIME.PRESIGNED_MEDIA,
    gcTime: QUERY_GC_TIME.PRESIGNED_MEDIA,
    retry: (failureCount, error) => {
      if (isApiError(error) && NON_RETRYABLE_SHARE_STATUSES.has(error.status)) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useShareContactProfileQuery(enabled: boolean) {
  return useQuery({
    queryKey: publicShareKeys.contact(),
    queryFn: ({ signal }) => fetchPublicProfile(signal),
    enabled,
    staleTime: QUERY_STALE_TIME.PUBLIC,
  });
}
