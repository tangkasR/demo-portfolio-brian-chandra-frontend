'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_GC_TIME, QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  fetchAdminProfile,
  upsertAdminProfile,
  type UpsertProfileInput,
} from '@/modules/dashboard/profile/profile.api';
import type { AdminProfile } from '@/modules/dashboard/profile/profile.schema';

export const profileKeys = {
  all: ['admin', 'profile'] as const,
};

export function useAdminProfileQuery() {
  return useQuery<AdminProfile | null>({
    queryKey: profileKeys.all,
    queryFn: ({ signal }) => fetchAdminProfile(signal),
    staleTime: QUERY_STALE_TIME.PRESIGNED_MEDIA,
    gcTime: QUERY_GC_TIME.PRESIGNED_MEDIA,
  });
}

export function useUpsertProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminProfile, Error, UpsertProfileInput>({
    mutationFn: upsertAdminProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(profileKeys.all, updated);
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
      queryClient.invalidateQueries({ queryKey: ['public', 'home'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    },
  });
}
