import { apiRequest } from '@/lib/api-client';
import {
  adminUsersPageEnvelopeSchema,
  singleAdminUserEnvelopeSchema,
  type AdminUserRecord,
  type UserFormValues,
} from '@/modules/dashboard/users/users.schema';

export interface FetchAdminUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: 'all' | 'active' | 'inactive';
  signal?: AbortSignal;
}

export async function fetchAdminUsers(params: FetchAdminUsersParams) {
  const query = new URLSearchParams();
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 15));
  if (params.search && params.search.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.isActive === 'active') {
    query.set('is_active', 'true');
  } else if (params.isActive === 'inactive') {
    query.set('is_active', 'false');
  }

  return apiRequest(`/api/admin/users?${query.toString()}`, {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal: params.signal,
    schema: adminUsersPageEnvelopeSchema,
  });
}

export async function createAdminUser(input: {
  values: UserFormValues;
  canSetSuperAdmin: boolean;
}): Promise<AdminUserRecord> {
  const { values, canSetSuperAdmin } = input;
  return apiRequest('/api/admin/users', {
    method: 'POST',
    auth: true,
    body: {
      username: values.username.trim(),
      password: values.password,
      full_name: values.full_name.trim() || null,
      email: values.email.trim() || null,
      is_active: values.is_active,
      is_super_admin: canSetSuperAdmin ? values.is_super_admin : false,
      role_ids: values.role_ids,
    },
    schema: singleAdminUserEnvelopeSchema,
  });
}

export async function updateAdminUser(input: {
  id: string;
  canSetSuperAdmin: boolean;
  values: Omit<UserFormValues, 'username' | 'password'>;
}): Promise<AdminUserRecord> {
  const { id, canSetSuperAdmin, values } = input;

  const body: Record<string, unknown> = {
    full_name: values.full_name.trim(),
    email: values.email.trim() || null,
    is_active: values.is_active,
    role_ids: values.role_ids,
  };

  if (canSetSuperAdmin) {
    body.is_super_admin = values.is_super_admin;
  }

  return apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    auth: true,
    body,
    schema: singleAdminUserEnvelopeSchema,
  });
}

export async function resetAdminUserPassword(input: {
  id: string;
  newPassword: string;
}): Promise<void> {
  await apiRequest(
    `/api/admin/users/${encodeURIComponent(input.id)}/password`,
    {
      method: 'PATCH',
      auth: true,
      body: {
        new_password: input.newPassword,
      },
    },
  );
}

export async function deleteAdminUser(id: string): Promise<void> {
  await apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}
