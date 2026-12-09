'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useAdminSession } from '@/components/AdminSessionProvider';
import { Modal } from '@/components/Modal';
import {
  AccessDeniedView,
  ConfirmDeleteModal,
  DashboardEmptyState,
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import { getMenuIcon } from '@/lib/rbac';
import { MenuFormModal } from '@/modules/dashboard/menus/components/MenuFormModal';
import {
  useAdminMenusQuery,
  useCreateMenuMutation,
  useDeleteMenuMutation,
  useReorderMenusMutation,
  useResetMenusMutation,
  useUpdateMenuMutation,
} from '@/modules/dashboard/menus/menus.hooks';
import type {
  AdminMenuConfigNode,
  MenuFormValues,
} from '@/modules/dashboard/menus/menus.schema';
import {
  useAdminPermissionsQuery,
  useAdminRolesQuery,
} from '@/modules/dashboard/roles/roles.hooks';
import {
  buttonDangerCls,
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
} from '@/utils/form-styles';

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

function MenusPageContent({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const {
    data: menus = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminMenusQuery();
  const { data: permissions = [] } = useAdminPermissionsQuery(
    canCreate || canUpdate,
  );
  const { data: roles = [] } = useAdminRolesQuery(canCreate || canUpdate);

  const createMutation = useCreateMenuMutation();
  const updateMutation = useUpdateMenuMutation();
  const reorderMutation = useReorderMenusMutation();
  const deleteMutation = useDeleteMenuMutation();
  const resetMutation = useResetMenusMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<AdminMenuConfigNode | null>(
    null,
  );
  const [modalError, setModalError] = useState<string | null>(null);
  const [deletingMenu, setDeletingMenu] = useState<AdminMenuConfigNode | null>(
    null,
  );
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="menus:read" />;
  }

  const nextSortOrder =
    menus.length > 0
      ? Math.max(...menus.map((m) => m.sort_order)) + 10
      : 10;

  const openCreateModal = () => {
    setEditingMenu(null);
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = (node: AdminMenuConfigNode) => {
    setEditingMenu(node);
    setModalError(null);
    setModalOpen(true);
  };

  const handleSubmitForm = (values: MenuFormValues) => {
    setModalError(null);

    if (editingMenu) {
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
            is_visible: values.is_visible,
            role_ids: values.role_ids,
          },
        },
        {
          onSuccess: () => {
            setModalOpen(false);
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
      return;
    }

    createMutation.mutate(values, {
      onSuccess: () => {
        setModalOpen(false);
        setFeedback({
          variant: 'success',
          message: `Menu "${values.label}" berhasil ditambahkan.`,
        });
      },
      onError: (err) => {
        setModalError(
          isApiError(err) ? err.message : 'Gagal menambahkan menu baru.',
        );
      },
    });
  };

  const handleToggleVisible = (node: AdminMenuConfigNode) => {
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

  const handleConfirmDelete = () => {
    if (!deletingMenu) return;
    const label = deletingMenu.label;

    deleteMutation.mutate(deletingMenu.id, {
      onSuccess: () => {
        setDeletingMenu(null);
        setFeedback({
          variant: 'success',
          message: `Menu "${label}" berhasil dihapus.`,
        });
      },
      onError: (err) => {
        setDeletingMenu(null);
        setFeedback({
          variant: 'error',
          message: isApiError(err) ? err.message : 'Gagal menghapus menu.',
        });
      },
    });
  };

  const handleConfirmResetDefaults = () => {
    resetMutation.mutate(undefined, {
      onSuccess: () => {
        setResetConfirmOpen(false);
        setFeedback({
          variant: 'success',
          message:
            'Seluruh menu sistem berhasil dikembalikan ke nama, ikon, dan urutan bawaan.',
        });
      },
      onError: (err) => {
        setResetConfirmOpen(false);
        setFeedback({
          variant: 'error',
          message: isApiError(err)
            ? err.message
            : 'Gagal mereset konfigurasi menu default.',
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
    const mutatingRow = updateMutation.isPending || reorderMutation.isPending;

    return (
      <div
        key={node.id}
        className={`flex flex-col justify-between gap-3 p-4 sm:px-5 sm:py-4 lg:flex-row lg:items-center ${
          isChild ? 'bg-surface-subtle/35 pl-8 sm:pl-11' : ''
        }`}
      >
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface-subtle text-primary-ink">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>

            <h2 className="text-sm font-semibold text-ink sm:text-base">
              {node.label}
            </h2>

            <code className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-muted">
              {node.menu_key}
            </code>

            {node.menu_type === 'group' ? (
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-ink">
                Grup
              </span>
            ) : node.menu_type === 'external' ? (
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-medium text-primary-ink">
                Eksternal
              </span>
            ) : null}

            {node.is_system ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Sistem</span>
              </span>
            ) : null}

            {!node.is_visible ? (
              <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-[11px] font-medium text-warning">
                Tersembunyi
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
            <span className="tabular-nums">Urutan {node.sort_order}</span>
            {node.route_path ? (
              <code className="font-mono text-[11px] text-ink-muted">
                {node.route_path}
              </code>
            ) : null}
            {node.required_permission_code ? (
              <span>
                Izin:{' '}
                <code className="font-mono text-[11px] text-ink">
                  {node.required_permission_code}
                </code>
              </span>
            ) : null}
            {node.roles.length > 0 ? (
              <span>
                Khusus peran: {node.roles.map((r) => r.name).join(', ')}
              </span>
            ) : null}
          </div>
        </div>

        {canUpdate || canDelete ? (
          <div className="flex w-full shrink-0 flex-wrap items-center gap-2 lg:w-auto">
            {canUpdate ? (
              <>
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
                <button
                  type="button"
                  disabled={mutatingRow}
                  onClick={() => handleToggleVisible(node)}
                  title={
                    node.is_visible ? 'Sembunyikan menu' : 'Tampilkan menu'
                  }
                  className={buttonSecondaryCls}
                >
                  {node.is_visible ? (
                    <Eye className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
                  )}
                  <span>{node.is_visible ? 'Tampil' : 'Sembunyi'}</span>
                </button>
                <button
                  type="button"
                  disabled={mutatingRow}
                  onClick={() => openEditModal(node)}
                  className={buttonSecondaryCls}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ubah</span>
                </button>
              </>
            ) : null}

            {canDelete ? (
              <button
                type="button"
                disabled={node.is_system}
                title={
                  node.is_system
                    ? 'Menu sistem bawaan tidak dapat dihapus.'
                    : undefined
                }
                onClick={() => setDeletingMenu(node)}
                className={buttonDangerSubtleCls}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Pengaturan Menu Admin
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Sesuaikan nama menu, ikon, pengelompokan 2-level, urutan tampil,
            serta visibilitas per peran langsung dari dasbor.
          </p>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
          {canUpdate ? (
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className={buttonSecondaryCls}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Default</span>
            </button>
          ) : null}
          {canCreate ? (
            <button
              type="button"
              onClick={openCreateModal}
              className={buttonPrimaryCls}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Menu</span>
            </button>
          ) : null}
        </div>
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
          title="Belum ada item menu"
          description="Tambahkan menu baru atau gunakan Reset Default untuk memulihkan struktur navigasi standar."
          action={
            canCreate ? (
              <button
                type="button"
                onClick={openCreateModal}
                className={buttonPrimaryCls}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Menu</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface">
          {menus.map((rootNode, rootIdx) => (
            <div key={rootNode.id} className="divide-y divide-border">
              {renderMenuRow(rootNode, menus, rootIdx, false)}
              {rootNode.children.map((childNode, childIdx) =>
                renderMenuRow(
                  childNode,
                  rootNode.children,
                  childIdx,
                  true,
                ),
              )}
            </div>
          ))}
        </div>
      )}

      <MenuFormModal
        key={editingMenu?.id ?? (modalOpen ? 'create-menu' : 'closed-menu')}
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingMenu(null);
        }}
        editingMenu={editingMenu}
        rootMenus={menus}
        permissions={permissions}
        roles={roles}
        defaultSortOrder={nextSortOrder}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        serverError={modalError}
        onSubmitValues={handleSubmitForm}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingMenu)}
        onClose={() => setDeletingMenu(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Menu Kustom"
        itemName={deletingMenu?.label ?? ''}
        isDeleting={deleteMutation.isPending}
      />

      <Modal
        isOpen={resetConfirmOpen}
        onClose={() => {
          if (!resetMutation.isPending) setResetConfirmOpen(false);
        }}
        closeOnBackdrop={!resetMutation.isPending}
        closeOnEscape={!resetMutation.isPending}
        size="sm"
        title="Reset Struktur Menu Default"
        description="Seluruh nama label, ikon, urutan, dan visibilitas menu bawaan sistem akan dikembalikan ke konfigurasi awal."
        footer={
          <>
            <button
              type="button"
              onClick={() => setResetConfirmOpen(false)}
              disabled={resetMutation.isPending}
              className={buttonSecondaryCls}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmResetDefaults}
              disabled={resetMutation.isPending}
              className={buttonDangerCls}
            >
              {resetMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Mereset...</span>
                </>
              ) : (
                <span>Ya, Reset Default</span>
              )}
            </button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Menu kustom non-sistem tidak akan terhapus, namun seluruh menu sistem
          akan kembali ke posisi semula.
        </p>
      </Modal>
    </div>
  );
}

export function MenusPage() {
  const { can } = useAdminSession();

  if (!can('menus:read')) {
    return <AccessDeniedView requiredPermission="menus:read" />;
  }

  return (
    <MenusPageContent
      canCreate={can('menus:create')}
      canUpdate={can('menus:update')}
      canDelete={can('menus:delete')}
    />
  );
}
