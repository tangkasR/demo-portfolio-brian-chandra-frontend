'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  clearAdminToken,
  loginAdmin,
  verifyAdminSession,
  type AdminUser,
} from '@/lib/auth';
import { QUERY_STALE_TIME } from '@/lib/query-provider';

export const authKeys = {
  all: ['admin', 'auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginAdmin,
    onSuccess: (result) => {
      if (result.user) {
        queryClient.setQueryData(authKeys.me(), result.user);
      } else {
        queryClient.invalidateQueries({ queryKey: authKeys.me() });
      }
    },
  });
}

export function useAdminMeQuery(initialData?: AdminUser) {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => verifyAdminSession({ signal }),
    initialData,
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useLogoutAdmin() {
  const queryClient = useQueryClient();

  return () => {
    clearAdminToken();
    queryClient.clear();
  };
}
