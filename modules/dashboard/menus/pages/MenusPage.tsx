'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Lock, Pencil } from 'lucide-react';
import {
  useAdminSession,
  useCurrentMenuTitle,
} from '@/components/AdminSessionProvider';
import {
  AccessDeniedView,
  DashboardEmptyState,
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import { getMenuIcon } from '@/lib/rbac';
import { MenuFormModal } from '@/modules/dashboard/menus/components/MenuFormModal';
import {
  useAdminMenusQuery,
  useReorderMenusMutation,
  useUpdateMenuMutation,
} from '@/modules/dashboard/menus/menus.hooks';
import {
  isProtectedAdminMenu,
  type AdminMenuConfigNode,
  type MenuFormValues,
} from '@/modules/dashboard/menus/menus.schema';
import {
  useAdminPermissionsQuery,
  useAdminRolesQuery,
} from '@/modules/dashboard/roles/roles.hooks';
import { buttonSecondaryCls } from '@/utils/form-styles';

function buildSiblingReorderPayload(
  siblings: AdminMenuConfigNode[],
  index: number,
  delta: -1 | 1,
): Array<{ id: string; parent_id: string | null; sort_order: number }> | null {
  const targetIndex = index + delta;
  if (targetIndex < 0 || targetIndex >= siblings.length) {
    return null;
  }

  const reordered = [...siblings];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, moved);

  return reordered.map((node, idx) => ({
    id: node.id,
    parent_id: node.parent_id,
    sort_order: (idx + 1) * 10,
  }));
}

function MenusPageContent({ canUpdate }: { canUpdate: boolean }) {
  const pageTitle = useCurrentMenuTitle('Pengaturan Menu Admin');
  const {
    data: menus = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminMenusQuery();
  const { data: permissions = [] } = useAdminPermissionsQuery(canUpdate);
  const { data: roles = [] } = useAdminRolesQuery(canUpdate);

  const updateMutation = useUpdateMenuMutation();
  const reorderMutation = useReorderMenusMutation();

  const [editingMenu, setEditingMenu] = useState<AdminMenuConfigNode | null>(
    null,
  );
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="menus:read" />;
  }

  const openEditModal = (node: AdminMenuConfigNode) => {
    setEditingMenu(node);
    setModalError(null);
  };

  const handleSubmitForm = (values: MenuFormValues) => {
    if (!editingMenu) return;
    setModalError(null);

    const isProtected = isProtectedAdminMenu(editingMenu, menus);

    updateMutation.mutate(
      {
        id: editingMenu.id,
        isSystem: editingMenu.is_system,
        menuType: editingMenu.menu_type,
        values: {
          parent_id: values.parent_id,
          label: values.label,
          icon_key: values.icon_key,
          route_path: values.route_path,
          open_in_new_tab: values.open_in_new_tab,
          required_permission_code: values.required_permission_code,
          sort_order: values.sort_order,
          is_visible: isProtected ? true : values.is_visible,
          role_ids: isProtected ? editingMenu.roles.map((r) => r.id) : values.role_ids,
        },
      },
      {
        onSuccess: () => {
          setEditingMenu(null);
          setFeedback({
            variant: 'success',
            message: `Menu "${values.label}" berhasil diperbarui.`,
          });
        },
        onError: (err) => {
          setModalError(
            isApiError(err) ? err.message : 'Gagal memperbarui menu.',
          );
        },
      },
    );
  };

  const handleToggleVisible = (node: AdminMenuConfigNode) => {
    if (isProtectedAdminMenu(node, menus)) {
      return;
    }

    updateMutation.mutate(
      {
        id: node.id,
        isSystem: node.is_system,
        menuType: node.menu_type,
        values: {
          parent_id: node.parent_id,
          label: node.label,
          icon_key: node.icon_key,
          route_path: node.route_path ?? '',
          open_in_new_tab: node.open_in_new_tab,
          required_permission_code: node.required_permission_code ?? '',
          sort_order: node.sort_order,
          is_visible: !node.is_visible,
          role_ids: node.roles.map((r) => r.id),
        },
      },
      {
        onSuccess: () => {
          setFeedback({
            variant: 'success',
            message: `Menu "${node.label}" kini ${!node.is_visible ? 'ditampilkan' : 'disembunyikan'}.`,
          });
        },
        onError: (err) => {
          setFeedback({
            variant: 'error',
            message: isApiError(err)
              ? err.message
              : 'Gagal mengubah visibilitas menu.',
          });
        },
      },
    );
  };

  const handleMoveSibling = (
    siblings: AdminMenuConfigNode[],
    index: number,
    delta: -1 | 1,
  ) => {
    const items = buildSiblingReorderPayload(siblings, index, delta);
    if (!items) return;

    reorderMutation.mutate(items, {
      onSuccess: () => {
        setFeedback({
          variant: 'success',
          message: 'Urutan menu berhasil diperbarui.',
        });
      },
      onError: (err) => {
        setFeedback({
          variant: 'error',
          message: isApiError(err)
            ? err.message
            : 'Gagal mengubah urutan menu.',
        });
      },
    });
  };

  const renderMenuRow = (
    node: AdminMenuConfigNode,
    siblings: AdminMenuConfigNode[],
    index: number,
    isChild = false,
  ) => {
    const Icon = getMenuIcon(node.icon_key);
    const isProtected = isProtectedAdminMenu(node, menus);
    const mutatingRow = updateMutation.isPending || reorderMutation.isPending;

    return (
      <div
        key={node.id}
        className={`flex flex-col justify-between gap-3 p-4 sm:px-5 sm:py-4 lg:flex-row lg:items-center ${
          isChild ? 'bg-surface-subtle/35 pl-8 sm:pl-11' : ''
        }`}
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface-subtle text-primary-ink">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>

            <h2 className="text-sm font-semibold text-ink sm:text-base">
              {node.label}
            </h2>

            {node.menu_type === 'group' ? (
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-ink">
                Grup
              </span>
            ) : node.menu_type === 'external' ? (
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-medium text-primary-ink">
                Eksternal
              </span>
            ) : null}

            {isProtected ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Menu Penting</span>
              </span>
            ) : null}

            {!isProtected && !node.is_visible ? (
              <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-[11px] font-medium text-warning">
                Tersembunyi
              </span>
            ) : null}
          </div>

          {!isProtected && node.roles.length > 0 ? (
            <p className="text-xs text-ink-muted">
              Khusus peran: {node.roles.map((r) => r.name).join(', ')}
            </p>
          ) : null}
        </div>

        {canUpdate ? (
          <div className="flex w-full shrink-0 flex-wrap items-center gap-2 lg:w-auto">
            <button
              type="button"
              disabled={index === 0 || mutatingRow}
              onClick={() => handleMoveSibling(siblings, index, -1)}
              aria-label={`Naikkan urutan ${node.label}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={index === siblings.length - 1 || mutatingRow}
              onClick={() => handleMoveSibling(siblings, index, 1)}
              aria-label={`Turunkan urutan ${node.label}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            {!isProtected ? (
              <button
                type="button"
                disabled={mutatingRow}
                onClick={() => handleToggleVisible(node)}
                title={node.is_visible ? 'Sembunyikan menu' : 'Tampilkan menu'}
                className={buttonSecondaryCls}
              >
                {node.is_visible ? (
                  <Eye className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                ) : (
                  <EyeOff
                    className="h-3.5 w-3.5 text-warning"
                    aria-hidden="true"
                  />
                )}
                <span>{node.is_visible ? 'Tampil' : 'Sembunyi'}</span>
              </button>
            ) : null}

            <button
              type="button"
              disabled={mutatingRow}
              onClick={() => openEditModal(node)}
              className={buttonSecondaryCls}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ubah</span>
            </button>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="border-b border-border pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {pageTitle}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Sesuaikan nama tampilan menu, ikon, urutan tampil, dan visibilitas
          navigasi bilah samping dasbor.
        </p>
      </header>

      {feedback ? (
        <StatusBanner
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      {isLoading ? (
        <DashboardListSkeleton rows={5} />
      ) : isError ? (
        <div className="space-y-4">
          <StatusBanner
            variant="error"
            message={
              isApiError(error)
                ? error.message
                : 'Gagal memuat konfigurasi menu admin.'
            }
          />
          <button
            type="button"
            onClick={() => void refetch()}
            className={buttonSecondaryCls}
          >
            Muat Ulang Data
          </button>
        </div>
      ) : menus.length === 0 ? (
        <DashboardEmptyState
          title="Belum ada konfigurasi menu"
          description="Data struktur menu belum tersedia dari server."
        />
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface">
          {menus.map((rootNode, rootIdx) => (
            <div key={rootNode.id} className="divide-y divide-border">
              {renderMenuRow(rootNode, menus, rootIdx, false)}
              {rootNode.children.map((childNode, childIdx) =>
                renderMenuRow(childNode, rootNode.children, childIdx, true),
              )}
            </div>
          ))}
        </div>
      )}

      <MenuFormModal
        key={editingMenu?.id ?? 'closed-menu'}
        isOpen={Boolean(editingMenu)}
        onClose={() => setEditingMenu(null)}
        editingMenu={editingMenu}
        isProtected={
          editingMenu ? isProtectedAdminMenu(editingMenu, menus) : false
        }
        rootMenus={menus}
        permissions={permissions}
        roles={roles}
        isSubmitting={updateMutation.isPending}
        serverError={modalError}
        onSubmitValues={handleSubmitForm}
      />
    </div>
  );
}

export function MenusPage() {
  const { can } = useAdminSession();

  if (!can('menus:read')) {
    return <AccessDeniedView requiredPermission="menus:read" />;
  }

  return <MenusPageContent canUpdate={can('menus:update')} />;
}
