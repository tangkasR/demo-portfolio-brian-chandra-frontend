'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIME } from '@/lib/query-provider';
import { authKeys } from '@/modules/dashboard/auth/auth.hooks';
import {
  createAdminRole,
  deleteAdminRole,
  fetchAdminPermissions,
  fetchAdminRoleDetail,
  fetchAdminRoles,
  updateAdminRole,
} from '@/modules/dashboard/roles/roles.api';

export const rolesKeys = {
  all: ['admin', 'roles'] as const,
  permissions: () => ['admin', 'permissions'] as const,
  detail: (id: string) => [...rolesKeys.all, 'detail', id] as const,
};

export function useAdminPermissionsQuery(enabled = true) {
  return useQuery({
    queryKey: rolesKeys.permissions(),
    queryFn: ({ signal }) => fetchAdminPermissions(signal),
    enabled,
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useAdminRolesQuery(enabled = true) {
  return useQuery({
    queryKey: rolesKeys.all,
    queryFn: ({ signal }) => fetchAdminRoles(signal),
    enabled,
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useAdminRoleDetailQuery(roleId: string | null) {
  return useQuery({
    queryKey: rolesKeys.detail(roleId ?? ''),
    queryFn: ({ signal }) => fetchAdminRoleDetail(roleId!, signal),
    enabled: Boolean(roleId),
    staleTime: QUERY_STALE_TIME.ADMIN,
  });
}

export function useCreateRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rolesKeys.all });
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

export function useUpdateRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminRole,
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: rolesKeys.all });
      queryClient.setQueryData(rolesKeys.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

export function useDeleteRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminRole,
    onSuccess: (_data, deletedId) => {
      queryClient.removeQueries({ queryKey: rolesKeys.detail(deletedId) });
      queryClient.invalidateQueries({ queryKey: rolesKeys.all });
      queryClient.invalidateQueries({ queryKey: rolesKeys.permissions() });
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}
