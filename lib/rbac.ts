import {
  Award,
  BarChart3,
  Briefcase,
  Camera,
  ExternalLink,
  FileText,
  Folder,
  FolderKanban,
  GitBranch,
  Globe,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Link2,
  Lock,
  Menu,
  Settings,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserRound,
  Users,
  Video,
  type LucideIcon,
} from 'lucide-react';

export interface AdminRoleSummary {
  id: string;
  code: string;
  name: string;
  is_system: boolean;
}

export interface AdminUser {
  id?: string | number;
  username: string;
  full_name?: string | null;
  name?: string;
  email?: string | null;
  is_active: boolean;
  is_super_admin: boolean;
  role?: string;
  roles: AdminRoleSummary[];
  last_login_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type MenuType = 'group' | 'item' | 'external';

export const MENU_ICON_KEYS = [
  'layout-dashboard',
  'user-round',
  'briefcase',
  'award',
  'camera',
  'git-branch',
  'folder-kanban',
  'link-2',
  'users',
  'shield',
  'menu',
  'settings',
  'image',
  'video',
  'globe',
  'bar-chart-3',
  'file-text',
  'folder',
  'star',
  'sparkles',
  'lock',
  'key-round',
  'sliders-horizontal',
  'external-link',
] as const;

export type MenuIconKey = (typeof MENU_ICON_KEYS)[number];

export const MENU_ICON_MAP: Record<MenuIconKey, LucideIcon> = {
  'layout-dashboard': LayoutDashboard,
  'user-round': UserRound,
  briefcase: Briefcase,
  award: Award,
  camera: Camera,
  'git-branch': GitBranch,
  'folder-kanban': FolderKanban,
  'link-2': Link2,
  users: Users,
  shield: Shield,
  menu: Menu,
  settings: Settings,
  image: ImageIcon,
  video: Video,
  globe: Globe,
  'bar-chart-3': BarChart3,
  'file-text': FileText,
  folder: Folder,
  star: Star,
  sparkles: Sparkles,
  lock: Lock,
  'key-round': KeyRound,
  'sliders-horizontal': SlidersHorizontal,
  'external-link': ExternalLink,
};

export const MENU_ICON_OPTIONS: ReadonlyArray<{
  key: MenuIconKey;
  label: string;
}> = [
  { key: 'layout-dashboard', label: 'Dasbor' },
  { key: 'user-round', label: 'Profil' },
  { key: 'briefcase', label: 'Layanan' },
  { key: 'award', label: 'Keunggulan' },
  { key: 'camera', label: 'Kamera' },
  { key: 'git-branch', label: 'Alur Kerja' },
  { key: 'folder-kanban', label: 'Proyek' },
  { key: 'link-2', label: 'Tautan' },
  { key: 'users', label: 'Pengguna' },
  { key: 'shield', label: 'Keamanan / Peran' },
  { key: 'menu', label: 'Menu' },
  { key: 'settings', label: 'Pengaturan' },
  { key: 'sliders-horizontal', label: 'Kontrol' },
  { key: 'image', label: 'Gambar' },
  { key: 'video', label: 'Video' },
  { key: 'globe', label: 'Web / Publik' },
  { key: 'bar-chart-3', label: 'Statistik' },
  { key: 'file-text', label: 'Dokumen' },
  { key: 'folder', label: 'Folder' },
  { key: 'star', label: 'Unggulan' },
  { key: 'sparkles', label: 'Kurasi' },
  { key: 'lock', label: 'Kunci' },
  { key: 'key-round', label: 'Akses' },
  { key: 'external-link', label: 'Tautan Luar' },
];

export function getMenuIcon(key?: string | null): LucideIcon {
  if (!key) {
    return Folder;
  }
  return MENU_ICON_MAP[key as MenuIconKey] ?? Folder;
}

export interface AdminNavigationNode {
  id: string;
  menu_key: string;
  label: string;
  icon_key: MenuIconKey;
  menu_type: MenuType;
  route_path: string | null;
  open_in_new_tab: boolean;
  sort_order: number;
  children: AdminNavigationNode[];
}

export interface AdminSession {
  admin: AdminUser;
  roles: AdminRoleSummary[];
  permissions: string[];
  menus: AdminNavigationNode[];
}

export function hasPermission(
  permissions: readonly string[],
  isSuperAdmin: boolean,
  code: string,
): boolean {
  if (isSuperAdmin || permissions.includes('*')) {
    return true;
  }
  return permissions.includes(code);
}

export function hasAnyPermission(
  permissions: readonly string[],
  isSuperAdmin: boolean,
  codes: readonly string[],
): boolean {
  if (isSuperAdmin || permissions.includes('*')) {
    return true;
  }
  return codes.some((code) => permissions.includes(code));
}

export function isNavigationNodeActive(
  node: AdminNavigationNode,
  pathname: string,
): boolean {
  if (node.menu_type !== 'item' || !node.route_path) {
    return false;
  }
  if (node.route_path === '/dashboard') {
    return pathname === '/dashboard';
  }
  return (
    pathname === node.route_path || pathname.startsWith(`${node.route_path}/`)
  );
}

export function hasActiveChildNavigationNode(
  node: AdminNavigationNode,
  pathname: string,
): boolean {
  return node.children.some((child) => isNavigationNodeActive(child, pathname));
}

export function findActiveNavigationNode(
  nodes: readonly AdminNavigationNode[],
  pathname: string,
): AdminNavigationNode | null {
  let bestMatch: AdminNavigationNode | null = null;
  let bestLength = -1;

  const inspect = (list: readonly AdminNavigationNode[]) => {
    for (const node of list) {
      if (isNavigationNodeActive(node, pathname) && node.route_path) {
        if (node.route_path.length > bestLength) {
          bestLength = node.route_path.length;
          bestMatch = node;
        }
      }
      if (node.children.length > 0) {
        inspect(node.children);
      }
    }
  };

  inspect(nodes);
  return bestMatch;
}
