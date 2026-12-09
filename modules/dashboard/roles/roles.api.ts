import { apiRequest } from '@/lib/api-client';
import {
  permissionsEnvelopeSchema,
  rolesEnvelopeSchema,
  singleRoleDetailEnvelopeSchema,
  type AdminRoleDetail,
  type AdminRoleSummaryRow,
  type PermissionItem,
  type RoleFormValues,
} from '@/modules/dashboard/roles/roles.schema';

export async function fetchAdminPermissions(
  signal?: AbortSignal,
): Promise<PermissionItem[]> {
  return apiRequest('/api/admin/permissions?limit=100', {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: permissionsEnvelopeSchema,
  });
}

export async function fetchAdminRoles(
  signal?: AbortSignal,
): Promise<AdminRoleSummaryRow[]> {
  return apiRequest('/api/admin/roles?limit=100', {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: rolesEnvelopeSchema,
  });
}

export async function fetchAdminRoleDetail(
  id: string,
  signal?: AbortSignal,
): Promise<AdminRoleDetail> {
  return apiRequest(`/api/admin/roles/${encodeURIComponent(id)}`, {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: singleRoleDetailEnvelopeSchema,
  });
}

export async function createAdminRole(
  values: RoleFormValues,
): Promise<AdminRoleDetail> {
  return apiRequest('/api/admin/roles', {
    method: 'POST',
    auth: true,
    body: {
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description.trim() || null,
      is_active: values.is_active,
      permission_codes: values.permission_codes,
    },
    schema: singleRoleDetailEnvelopeSchema,
  });
}

export async function updateAdminRole(input: {
  id: string;
  isSystem?: boolean;
  roleCode?: string;
  values: Omit<RoleFormValues, 'code'>;
}): Promise<AdminRoleDetail> {
  const isLockedSuperAdmin =
    Boolean(input.isSystem) && input.roleCode === 'super_admin';

  const body: Record<string, unknown> = {
    name: input.values.name.trim(),
    description: input.values.description.trim() || null,
  };

  if (!input.isSystem) {
    body.is_active = input.values.is_active;
  }

  if (!isLockedSuperAdmin) {
    body.permission_codes = input.values.permission_codes;
  }

  return apiRequest(`/api/admin/roles/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    auth: true,
    body,
    schema: singleRoleDetailEnvelopeSchema,
  });
}

export async function updateAdminRolePermissions(input: {
  id: string;
  permissionCodes: string[];
}): Promise<AdminRoleDetail> {
  return apiRequest(
    `/api/admin/roles/${encodeURIComponent(input.id)}/permissions`,
    {
      method: 'PUT',
      auth: true,
      body: {
        permission_codes: input.permissionCodes,
      },
      schema: singleRoleDetailEnvelopeSchema,
    },
  );
}

export async function deleteAdminRole(id: string): Promise<void> {
  await apiRequest(`/api/admin/roles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}
