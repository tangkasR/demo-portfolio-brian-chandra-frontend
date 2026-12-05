'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  createAdminWorkflow,
  deleteAdminWorkflow,
  fetchAdminWorkflows,
  updateAdminWorkflow,
} from '@/modules/dashboard/workflows/workflows.api';

export const workflowsKeys = {
  all: ['admin', 'workflows'] as const,
};

function invalidateWorkflowRelatedQueries(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  queryClient.invalidateQueries({ queryKey: workflowsKeys.all });
  queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
  queryClient.invalidateQueries({ queryKey: ['public', 'home'] });
  queryClient.invalidateQueries({ queryKey: ['public', 'share'] });
}

export function useAdminWorkflowsQuery() {
  return useQuery({
    queryKey: workflowsKeys.all,
    queryFn: ({ signal }) => fetchAdminWorkflows(signal),
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useCreateWorkflowMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAdminWorkflow,
    onSuccess: () => invalidateWorkflowRelatedQueries(queryClient),
  });
}

export function useUpdateWorkflowMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAdminWorkflow,
    onSuccess: () => invalidateWorkflowRelatedQueries(queryClient),
  });
}

export function useDeleteWorkflowMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminWorkflow,
    onSuccess: () => invalidateWorkflowRelatedQueries(queryClient),
  });
}
