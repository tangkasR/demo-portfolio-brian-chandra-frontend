'use client';

import { useQuery } from '@tanstack/react-query';
import { QUERY_GC_TIME, QUERY_STALE_TIME } from '@/lib/query-provider';
import { fetchPublicHomeData } from '@/modules/public/home/home.api';

export const publicHomeKeys = {
  all: ['public', 'home'] as const,
  aggregate: () => [...publicHomeKeys.all, 'aggregate'] as const,
};

export function usePublicHomeQuery() {
  return useQuery({
    queryKey: publicHomeKeys.aggregate(),
    queryFn: ({ signal }) => fetchPublicHomeData(signal),
    staleTime: QUERY_STALE_TIME.PRESIGNED_MEDIA,
    gcTime: QUERY_GC_TIME.PRESIGNED_MEDIA,
  });
}
