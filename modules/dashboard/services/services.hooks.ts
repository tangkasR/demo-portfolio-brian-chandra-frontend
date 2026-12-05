'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  createAdminService,
  deleteAdminService,
  fetchAdminServices,
  updateAdminService,
} from '@/modules/dashboard/services/services.api';

export const servicesKeys = {
  all: ['admin', 'services'] as const,
};

function invalidateServiceRelatedQueries(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  queryClient.invalidateQueries({ queryKey: servicesKeys.all });
  queryClient.invalidateQueries({ queryKey: ['public', 'home'] });
  queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
}

export function useAdminServicesQuery() {
  return useQuery({
    queryKey: servicesKeys.all,
    queryFn: ({ signal }) => fetchAdminServices(signal),
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useCreateServiceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAdminService,
    onSuccess: () => invalidateServiceRelatedQueries(queryClient),
  });
}

export function useUpdateServiceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAdminService,
    onSuccess: () => invalidateServiceRelatedQueries(queryClient),
  });
}

export function useDeleteServiceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminService,
    onSuccess: () => invalidateServiceRelatedQueries(queryClient),
  });
}
