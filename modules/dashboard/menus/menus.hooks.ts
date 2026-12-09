'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIME } from '@/lib/query-provider';
import { authKeys } from '@/modules/dashboard/auth/auth.hooks';
import {
  createAdminMenu,
  deleteAdminMenu,
  fetchAdminMenus,
  reorderAdminMenus,
  resetAdminMenusToDefaults,
  updateAdminMenu,
} from '@/modules/dashboard/menus/menus.api';

export const menusKeys = {
  all: ['admin', 'menus'] as const,
};

export function useAdminMenusQuery(enabled = true) {
  return useQuery({
    queryKey: menusKeys.all,
    queryFn: ({ signal }) => fetchAdminMenus(signal),
    enabled,
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useCreateMenuMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminMenu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menusKeys.all });
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      queryClient.invalidateQueries({ queryKey: authKeys.navigation() });
    },
  });
}

export function useUpdateMenuMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminMenu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menusKeys.all });
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      queryClient.invalidateQueries({ queryKey: authKeys.navigation() });
    },
  });
}

export function useReorderMenusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reorderAdminMenus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menusKeys.all });
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      queryClient.invalidateQueries({ queryKey: authKeys.navigation() });
    },
  });
}

export function useDeleteMenuMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminMenu,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menusKeys.all });
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      queryClient.invalidateQueries({ queryKey: authKeys.navigation() });
    },
  });
}

export function useResetMenusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetAdminMenusToDefaults,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: menusKeys.all });
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      queryClient.invalidateQueries({ queryKey: authKeys.navigation() });
    },
  });
}
