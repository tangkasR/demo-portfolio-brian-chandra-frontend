'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIME } from '@/lib/query-provider';
import {
  createAdminShareLink,
  deleteAdminShareLink,
  fetchAdminShareLinkDetail,
  fetchAdminShareLinks,
  updateAdminShareLink,
  updateShareLinkIp,
} from '@/modules/dashboard/share-links/share-links.api';

export const shareLinksKeys = {
  all: ['admin', 'share-links'] as const,
  detail: (id: string) => [...shareLinksKeys.all, id] as const,
};

function invalidateShareLinkQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  linkId?: string,
) {
  queryClient.invalidateQueries({ queryKey: shareLinksKeys.all });
  if (linkId) {
    queryClient.invalidateQueries({ queryKey: shareLinksKeys.detail(linkId) });
  }
  queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
}

export function useAdminShareLinksQuery() {
  return useQuery({
    queryKey: shareLinksKeys.all,
    queryFn: ({ signal }) => fetchAdminShareLinks(signal),
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useAdminShareLinkDetailQuery(linkId: string | null) {
  return useQuery({
    queryKey: shareLinksKeys.detail(linkId ?? ''),
    queryFn: ({ signal }) => fetchAdminShareLinkDetail(linkId ?? '', signal),
    enabled: Boolean(linkId),
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useCreateShareLinkMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAdminShareLink,
    onSuccess: () => invalidateShareLinkQueries(queryClient),
  });
}

export function useUpdateShareLinkMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAdminShareLink,
    onSuccess: (updated) => invalidateShareLinkQueries(queryClient, updated.id),
  });
}

export function useDeleteShareLinkMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminShareLink,
    onSuccess: () => invalidateShareLinkQueries(queryClient),
  });
}

export function useUpdateShareLinkIpMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateShareLinkIp,
    onSuccess: (_, variables) =>
      invalidateShareLinkQueries(queryClient, variables.linkId),
  });
}
