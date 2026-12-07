'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_GC_TIME, QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  createAdminGearCategory,
  createAdminGearItem,
  deleteAdminGearCategory,
  deleteAdminGearItem,
  fetchAdminGears,
  updateAdminGearCategory,
  updateAdminGearItem,
  type CreateGearItemInput,
  type UpdateGearItemInput,
} from '@/modules/dashboard/gears/gears.api';
import type {
  AdminGear,
  AdminGearItem,
  GearCategoryFormValues,
} from '@/modules/dashboard/gears/gears.schema';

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

export function useCreateGearCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminGear, Error, GearCategoryFormValues>({
    mutationFn: createAdminGearCategory,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}

export function useUpdateGearCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    AdminGear,
    Error,
    { id: string; values: GearCategoryFormValues }
  >({
    mutationFn: updateAdminGearCategory,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}

export function useDeleteGearCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminGearCategory,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}

export function useCreateGearItemMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminGearItem, Error, CreateGearItemInput>({
    mutationFn: createAdminGearItem,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}

export function useUpdateGearItemMutation() {
  const queryClient = useQueryClient();
  return useMutation<AdminGearItem, Error, UpdateGearItemInput>({
    mutationFn: updateAdminGearItem,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}

export function useDeleteGearItemMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminGearItem,
    onSuccess: () => invalidateGearRelatedQueries(queryClient),
  });
}
