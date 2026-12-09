'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIME } from '@/lib/query-provider';
import { authKeys } from '@/modules/dashboard/auth/auth.hooks';
import { rolesKeys } from '@/modules/dashboard/roles/roles.hooks';
import {
  createAdminUser,
  deleteAdminUser,
  fetchAdminUsers,
  resetAdminUserPassword,
  updateAdminUser,
  type FetchAdminUsersParams,
} from '@/modules/dashboard/users/users.api';

export const usersKeys = {
  all: ['admin', 'users'] as const,
  list: (params: Omit<FetchAdminUsersParams, 'signal'>) =>
    [...usersKeys.all, params] as const,
};

export function useAdminUsersQuery(
  params: Omit<FetchAdminUsersParams, 'signal'>,
  enabled = true,
) {
  return useQuery({
    queryKey: usersKeys.list(params),
    queryFn: ({ signal }) => fetchAdminUsers({ ...params, signal }),
    enabled,
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useCreateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.all });
      queryClient.invalidateQueries({ queryKey: rolesKeys.all });
    },
  });
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.all });
      queryClient.invalidateQueries({ queryKey: rolesKeys.all });
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

export function useResetUserPasswordMutation() {
  return useMutation({
    mutationFn: resetAdminUserPassword,
  });
}

export function useDeleteUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.all });
      queryClient.invalidateQueries({ queryKey: rolesKeys.all });
    },
  });
}
