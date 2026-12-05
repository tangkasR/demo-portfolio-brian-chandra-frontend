'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  createAdminAdvantage,
  deleteAdminAdvantage,
  fetchAdminAdvantages,
  reorderAdminAdvantages,
  updateAdminAdvantage,
} from '@/modules/dashboard/advantages/advantages.api';

export const advantagesKeys = {
  all: ['admin', 'advantages'] as const,
};

function invalidateAdvantageRelatedQueries(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  queryClient.invalidateQueries({ queryKey: advantagesKeys.all });
  queryClient.invalidateQueries({ queryKey: ['public', 'home'] });
  queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
}

export function useAdminAdvantagesQuery() {
  return useQuery({
    queryKey: advantagesKeys.all,
    queryFn: ({ signal }) => fetchAdminAdvantages(signal),
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useCreateAdvantageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAdminAdvantage,
    onSuccess: () => invalidateAdvantageRelatedQueries(queryClient),
  });
}

export function useUpdateAdvantageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAdminAdvantage,
    onSuccess: () => invalidateAdvantageRelatedQueries(queryClient),
  });
}

export function useDeleteAdvantageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminAdvantage,
    onSuccess: () => invalidateAdvantageRelatedQueries(queryClient),
  });
}

export function useReorderAdvantagesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reorderAdminAdvantages,
    onSuccess: () => invalidateAdvantageRelatedQueries(queryClient),
  });
}
