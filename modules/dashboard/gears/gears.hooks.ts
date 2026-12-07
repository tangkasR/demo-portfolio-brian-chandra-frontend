'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_GC_TIME, QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  createAdminGear,
  deleteAdminGear,
  fetchAdminGears,
  updateAdminGear,
  type CreateGearInput,
  type UpdateGearInput,
} from '@/modules/dashboard/gears/gears.api';
import type { AdminGear } from '@/modules/dashboard/gears/gears.schema';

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
  return useMutation<AdminGear, Error, CreateGearInput>({
    mutationFn: createAdminGear,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}

export function useUpdateGearMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminGear, Error, UpdateGearInput>({
    mutationFn: updateAdminGear,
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
