'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_GC_TIME, QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  fetchAdminProfile,
  uploadAdminProfileImage,
  upsertAdminProfile,
} from '@/modules/dashboard/profile/profile.api';

export const profileKeys = {
  all: ['admin', 'profile'] as const,
};

export function useAdminProfileQuery() {
  return useQuery({
    queryKey: profileKeys.all,
    queryFn: ({ signal }) => fetchAdminProfile(signal),
    staleTime: QUERY_STALE_TIME.PRESIGNED_MEDIA,
    gcTime: QUERY_GC_TIME.PRESIGNED_MEDIA,
  });
}

export function useUpsertProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertAdminProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(profileKeys.all, updated);
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
      queryClient.invalidateQueries({ queryKey: ['public', 'home'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    },
  });
}

export function useUploadProfileImageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadAdminProfileImage,
    onSuccess: (updated) => {
      queryClient.setQueryData(profileKeys.all, updated);
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
      queryClient.invalidateQueries({ queryKey: ['public', 'home'] });
    },
  });
}
