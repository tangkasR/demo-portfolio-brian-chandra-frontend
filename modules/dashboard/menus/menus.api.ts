import { apiRequest } from '@/lib/api-client';
import {
  adminMenusEnvelopeSchema,
  singleAdminMenuEnvelopeSchema,
  type AdminMenuConfigNode,
  type MenuFormValues,
} from '@/modules/dashboard/menus/menus.schema';

export async function fetchAdminMenus(
  signal?: AbortSignal,
): Promise<AdminMenuConfigNode[]> {
  return apiRequest('/api/admin/menus', {
    method: 'GET',
    auth: true,
    cache: 'no-store',
    signal,
    schema: adminMenusEnvelopeSchema,
  });
}

export async function createAdminMenu(
  values: MenuFormValues,
): Promise<AdminMenuConfigNode> {
  const isGroup = values.menu_type === 'group';

  return apiRequest('/api/admin/menus', {
    method: 'POST',
    auth: true,
    body: {
      menu_key: values.menu_key.trim(),
      parent_id: isGroup ? null : values.parent_id || null,
      label: values.label.trim(),
      icon_key: values.icon_key,
      menu_type: values.menu_type,
      route_path: isGroup ? null : values.route_path.trim(),
      open_in_new_tab: isGroup ? false : values.open_in_new_tab,
      required_permission_code:
        values.required_permission_code.trim() || null,
      sort_order: values.sort_order,
      is_visible: values.is_visible,
      role_ids: values.role_ids,
    },
    schema: singleAdminMenuEnvelopeSchema,
  });
}

export async function updateAdminMenu(input: {
  id: string;
  isSystem: boolean;
  menuType: AdminMenuConfigNode['menu_type'];
  values: Omit<MenuFormValues, 'menu_key' | 'menu_type'>;
}): Promise<AdminMenuConfigNode> {
  const isGroup = input.menuType === 'group';
  const body: Record<string, unknown> = {
    parent_id: isGroup ? null : input.values.parent_id || null,
    label: input.values.label.trim(),
    icon_key: input.values.icon_key,
    open_in_new_tab: isGroup ? false : input.values.open_in_new_tab,
    required_permission_code:
      input.values.required_permission_code.trim() || null,
    sort_order: input.values.sort_order,
    is_visible: input.values.is_visible,
    role_ids: input.values.role_ids,
  };

  if (!input.isSystem) {
    body.route_path = isGroup ? null : input.values.route_path.trim();
  }

  return apiRequest(`/api/admin/menus/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    auth: true,
    body,
    schema: singleAdminMenuEnvelopeSchema,
  });
}

export async function reorderAdminMenus(
  items: Array<{ id: string; parent_id: string | null; sort_order: number }>,
): Promise<void> {
  await apiRequest('/api/admin/menus/reorder', {
    method: 'PATCH',
    auth: true,
    body: { items },
  });
}

export async function deleteAdminMenu(id: string): Promise<void> {
  await apiRequest(`/api/admin/menus/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
}

export async function resetAdminMenusToDefaults(): Promise<
  AdminMenuConfigNode[]
> {
  return apiRequest('/api/admin/menus/reset-defaults', {
    method: 'POST',
    auth: true,
    schema: adminMenusEnvelopeSchema,
  });
}
