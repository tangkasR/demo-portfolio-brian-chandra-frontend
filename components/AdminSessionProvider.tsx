'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  findActiveNavigationNode,
  hasAnyPermission,
  hasPermission,
  type AdminNavigationNode,
  type AdminRoleSummary,
  type AdminSession,
  type AdminUser,
} from '@/lib/rbac';
import { authKeys, useAdminMeQuery } from '@/modules/dashboard/auth/auth.hooks';

export interface AdminSessionContextValue {
  session: AdminSession;
  admin: AdminUser;
  roles: AdminRoleSummary[];
  permissions: string[];
  menus: AdminNavigationNode[];
  isSuperAdmin: boolean;
  can: (permissionCode: string) => boolean;
  canAny: (...permissionCodes: string[]) => boolean;
  refreshSession: () => Promise<void>;
}

const AdminSessionContext = createContext<AdminSessionContextValue | null>(
  null,
);

export function AdminSessionProvider({
  initialSession,
  children,
}: {
  initialSession: AdminSession;
  children: ReactNode;
}) {
  const queryClient = useQueryClient();
  const { data } = useAdminMeQuery(initialSession);
  const session = data ?? initialSession;

  const isSuperAdmin = useMemo(
    () =>
      Boolean(session.admin.is_super_admin) ||
      session.permissions.includes('*') ||
      session.roles.some((role) => role.code === 'super_admin'),
    [session],
  );

  const can = useCallback(
    (permissionCode: string) =>
      hasPermission(session.permissions, isSuperAdmin, permissionCode),
    [session.permissions, isSuperAdmin],
  );

  const canAny = useCallback(
    (...permissionCodes: string[]) =>
      hasAnyPermission(session.permissions, isSuperAdmin, permissionCodes),
    [session.permissions, isSuperAdmin],
  );

  const refreshSession = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: authKeys.me() });
  }, [queryClient]);

  const value = useMemo<AdminSessionContextValue>(
    () => ({
      session,
      admin: session.admin,
      roles: session.roles,
      permissions: session.permissions,
      menus: session.menus,
      isSuperAdmin,
      can,
      canAny,
      refreshSession,
    }),
    [session, isSuperAdmin, can, canAny, refreshSession],
  );

  return (
    <AdminSessionContext.Provider value={value}>
      {children}
    </AdminSessionContext.Provider>
  );
}

export function useAdminSession(): AdminSessionContextValue {
  const context = useContext(AdminSessionContext);
  if (!context) {
    throw new Error(
      'useAdminSession harus digunakan di dalam AdminSessionProvider.',
    );
  }
  return context;
}

export function useCurrentMenuTitle(fallback: string): string {
  const pathname = usePathname();
  const { menus } = useAdminSession();

  return useMemo(() => {
    const active = findActiveNavigationNode(menus, pathname);
    return active?.label || fallback;
  }, [menus, pathname, fallback]);
}
