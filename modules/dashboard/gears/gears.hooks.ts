'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_GC_TIME, QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  createAdminGear,
  deleteAdminGear,
  fetchAdminGears,
  updateAdminGear,
  uploadAdminGearImage,
} from '@/modules/dashboard/gears/gears.api';

export const gearsKeys = {
  all: ['admin', 'gears'] as const,
};

function invalidateGearRelatedQueries(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  queryClient.invalidateQueries({ queryKey: gearsKeys.all });
  queryClient.invalidateQueries({ queryKey: ['public', 'home'] });
  queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
}

export function useAdminGearsQuery() {
  return useQuery({
    queryKey: gearsKeys.all,
    queryFn: ({ signal }) => fetchAdminGears(signal),
    staleTime: QUERY_STALE_TIME.PRESIGNED_MEDIA,
    gcTime: QUERY_GC_TIME.PRESIGNED_MEDIA,
  });
}

export function useCreateGearMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAdminGear,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}

export function useUpdateGearMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAdminGear,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}

export function useUploadGearImageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadAdminGearImage,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}

export function useDeleteGearMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminGear,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}
