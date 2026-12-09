'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAdminNavigation,
  loginAdmin,
  logoutAdminSession,
  verifyAdminSession,
  type AdminSession,
} from '@/lib/auth';
import { QUERY_STALE_TIME } from '@/lib/query-provider';

export const authKeys = {
  all: ['admin', 'auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
  navigation: () => [...authKeys.all, 'navigation'] as const,
};

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

export function useAdminMeQuery(initialData?: AdminSession) {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => verifyAdminSession({ signal }),
    initialData,
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useAdminNavigationQuery() {
  return useQuery({
    queryKey: authKeys.navigation(),
    queryFn: ({ signal }) => fetchAdminNavigation(signal),
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useLogoutAdmin() {
  const queryClient = useQueryClient();

  return async () => {
    await logoutAdminSession();
    queryClient.clear();
  };
}
