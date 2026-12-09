import { z } from 'zod';
import { adminRoleSummarySchema } from '@/lib/auth';
import {
  MENU_ICON_KEYS,
  type MenuIconKey,
  type MenuType,
} from '@/lib/rbac';

const iconKeySet = new Set<string>(MENU_ICON_KEYS);

function parseIconKey(raw?: string): MenuIconKey {
  if (raw && iconKeySet.has(raw)) {
    return raw as MenuIconKey;
  }
  return 'folder';
}

export interface AdminMenuRoleRef {
  id: string;
  code: string;
  name: string;
}

export interface AdminMenuConfigNode {
  id: string;
  parent_id: string | null;
  menu_key: string;
  label: string;
  icon_key: MenuIconKey;
  menu_type: MenuType;
  route_path: string | null;
  open_in_new_tab: boolean;
  required_permission_code: string | null;
  sort_order: number;
  is_visible: boolean;
  is_system: boolean;
  roles: AdminMenuRoleRef[];
  children: AdminMenuConfigNode[];
  created_at?: string;
  updated_at?: string;
}

const rawMenuNodeSchema = z
  .object({
    id: z.string(),
    parent_id: z.string().nullable().optional(),
    menu_key: z.string(),
    label: z.string(),
    icon_key: z.string().optional(),
    menu_type: z.enum(['group', 'item', 'external']).default('item'),
    route_path: z.string().nullable().optional(),
    open_in_new_tab: z.boolean().optional().default(false),
    required_permission_code: z.string().nullable().optional(),
    sort_order: z.number().int().optional().default(0),
    is_visible: z.boolean().optional().default(true),
    is_system: z.boolean().optional().default(false),
    roles: z.array(adminRoleSummarySchema).optional().default([]),
    children: z.array(z.unknown()).optional(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
  })
  .passthrough();

function parseMenuConfigNodes(rawList: unknown): AdminMenuConfigNode[] {
  if (!Array.isArray(rawList)) {
    return [];
  }
  const nodes: AdminMenuConfigNode[] = [];
  for (const item of rawList) {
    const parsed = rawMenuNodeSchema.safeParse(item);
    if (!parsed.success) {
      continue;
    }
    const d = parsed.data;
    nodes.push({
      id: d.id,
      parent_id: d.parent_id ?? null,
      menu_key: d.menu_key,
      label: d.label,
      icon_key: parseIconKey(d.icon_key),
      menu_type: d.menu_type,
      route_path: d.route_path ?? null,
      open_in_new_tab: d.open_in_new_tab,
      required_permission_code: d.required_permission_code ?? null,
      sort_order: d.sort_order,
      is_visible: d.is_visible,
      is_system: d.is_system,
      roles: d.roles.map((r) => ({ id: r.id, code: r.code, name: r.name })),
      children: parseMenuConfigNodes(d.children),
      created_at: d.created_at,
      updated_at: d.updated_at,
    });
  }
  return [...nodes].sort((a, b) => a.sort_order - b.sort_order);
}

export const adminMenusEnvelopeSchema: z.ZodType<AdminMenuConfigNode[]> = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const rawList = Array.isArray(payload)
      ? payload
      : top && Array.isArray(top.data)
        ? top.data
        : null;

    if (!rawList) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format konfigurasi menu admin tidak sesuai.',
      });
      return z.NEVER;
    }

    return parseMenuConfigNodes(rawList);
  });

export const singleAdminMenuEnvelopeSchema: z.ZodType<AdminMenuConfigNode> = z
  .unknown()
  .transform((payload, ctx) => {
    const top =
      payload && typeof payload === 'object'
        ? (payload as Record<string, unknown>)
        : null;
    const candidate =
      top && top.data && typeof top.data === 'object' ? top.data : payload;
    const list = parseMenuConfigNodes([candidate]);
    if (list.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format detail menu admin tidak sesuai.',
      });
      return z.NEVER;
    }
    return list[0];
  });

export type MenuFormValues = {
  menu_key: string;
  parent_id: string | null;
  label: string;
  icon_key: MenuIconKey;
  menu_type: MenuType;
  route_path: string;
  open_in_new_tab: boolean;
  required_permission_code: string;
  sort_order: number;
  is_visible: boolean;
  role_ids: string[];
};

const PROTECTED_MENU_KEYS = new Set([
  'access_control',
  'rbac_users',
  'rbac_roles',
  'rbac_menus',
]);

const PROTECTED_MENU_PATHS = new Set([
  '/dashboard/users',
  '/dashboard/roles',
  '/dashboard/menus',
]);

export function isProtectedAdminMenu(
  node: Pick<AdminMenuConfigNode, 'menu_key' | 'route_path' | 'parent_id'>,
  rootMenus: readonly AdminMenuConfigNode[] = [],
): boolean {
  if (PROTECTED_MENU_KEYS.has(node.menu_key)) {
    return true;
  }
  if (node.route_path && PROTECTED_MENU_PATHS.has(node.route_path)) {
    return true;
  }
  if (node.parent_id) {
    const parent = rootMenus.find((root) => root.id === node.parent_id);
    if (parent && PROTECTED_MENU_KEYS.has(parent.menu_key)) {
      return true;
    }
  }
  return false;
}

export function validateMenuForm(
  values: MenuFormValues,
  options: { isEditing: boolean; isSystem: boolean },
): Partial<
  Record<
    'menu_key' | 'label' | 'route_path' | 'sort_order',
    string
  >
> {
  const errors: Partial<
    Record<'menu_key' | 'label' | 'route_path' | 'sort_order', string>
  > = {};

  if (!options.isEditing) {
    const key = values.menu_key.trim();
    if (!key) {
      errors.menu_key = 'Kunci menu wajib diisi.';
    } else if (!/^[a-z][a-z0-9_]{1,62}$/.test(key)) {
      errors.menu_key =
        'Gunakan huruf kecil, angka, atau garis bawah (2–63 karakter, diawali huruf).';
    }
  }

  const label = values.label.trim();
  if (!label) {
    errors.label = 'Nama tampilan menu wajib diisi.';
  } else if (label.length > 100) {
    errors.label = 'Nama tampilan maksimal 100 karakter.';
  }

  if (!options.isSystem && values.menu_type !== 'group') {
    const route = values.route_path.trim();
    if (!route) {
      errors.route_path = 'Tujuan rute / URL wajib diisi.';
    } else if (values.menu_type === 'item' && !route.startsWith('/')) {
      errors.route_path = 'Rute internal harus diawali tanda "/".';
    } else if (
      values.menu_type === 'external' &&
      !/^https?:\/\/\S+$/i.test(route)
    ) {
      errors.route_path = 'Tautan eksternal harus diawali http:// atau https://.';
    }
  }

  if (!Number.isInteger(values.sort_order) || values.sort_order < 0) {
    errors.sort_order = 'Urutan harus berupa bilangan bulat 0 atau lebih.';
  }

  return errors;
}
