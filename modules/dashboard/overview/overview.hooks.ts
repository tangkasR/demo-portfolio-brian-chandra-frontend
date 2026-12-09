'use client';

import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIME } from '@/lib/query-provider';
import { fetchDashboardOverview } from '@/modules/dashboard/overview/overview.api';

export const overviewKeys = {
  all: ['admin', 'overview'] as const,
};

export function useDashboardOverviewQuery(enabled = true) {
  return useQuery({
    queryKey: overviewKeys.all,
    queryFn: ({ signal }) => fetchDashboardOverview(signal),
    enabled,
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}
