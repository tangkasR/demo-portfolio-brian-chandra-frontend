'use client';

import { useState } from 'react';
import { KeyRound, Lock, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useAdminSession } from '@/components/AdminSessionProvider';
import {
  AccessDeniedView,
  ConfirmDeleteModal,
  DashboardEmptyState,
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import { RoleFormModal } from '@/modules/dashboard/roles/components/RoleFormModal';
import { fetchAdminRoleDetail } from '@/modules/dashboard/roles/roles.api';
import {
  useAdminPermissionsQuery,
  useAdminRolesQuery,
  useCreateRoleMutation,
  useDeleteRoleMutation,
  useUpdateRoleMutation,
} from '@/modules/dashboard/roles/roles.hooks';
import type {
  AdminRoleDetail,
  AdminRoleSummaryRow,
  RoleFormValues,
} from '@/modules/dashboard/roles/roles.schema';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
} from '@/utils/form-styles';

function RolesPageContent({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const {
    data: roles = [],
    isLoading: rolesLoading,
    isError: rolesError,
    error: rolesErrorObj,
    refetch: refetchRoles,
  } = useAdminRolesQuery();
  const { data: permissions = [], isLoading: permissionsLoading } =
    useAdminPermissionsQuery();

  const createMutation = useCreateRoleMutation();
  const updateMutation = useUpdateRoleMutation();
  const deleteMutation = useDeleteRoleMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRoleDetail | null>(null);
  const [loadingRoleId, setLoadingRoleId] = useState<string | null>(null);
  const [deletingRole, setDeletingRole] = useState<AdminRoleSummaryRow | null>(
    null,
  );
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  if (rolesError && isApiError(rolesErrorObj) && rolesErrorObj.status === 403) {
    return <AccessDeniedView requiredPermission="roles:read" />;
  }

  const openCreateModal = () => {
    setEditingRole(null);
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = async (role: AdminRoleSummaryRow) => {
    setFeedback(null);
    setModalError(null);
    setLoadingRoleId(role.id);
    try {
      const detail = await fetchAdminRoleDetail(role.id);
      setEditingRole(detail);
      setModalOpen(true);
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: isApiError(err)
          ? err.message
          : 'Gagal memuat detail izin peran.',
      });
    } finally {
      setLoadingRoleId(null);
    }
  };

  const handleSubmitForm = (values: RoleFormValues) => {
    setModalError(null);

    if (editingRole) {
      updateMutation.mutate(
        {
          id: editingRole.id,
          isSystem: editingRole.is_system,
          roleCode: editingRole.code,
          values: {
            name: values.name,
            description: values.description,
            is_active: values.is_active,
            permission_codes: values.permission_codes,
          },
        },
        {
          onSuccess: () => {
            setModalOpen(false);
            setEditingRole(null);
            setFeedback({
              variant: 'success',
              message: `Peran "${values.name}" berhasil diperbarui.`,
            });
          },
          onError: (err) => {
            setModalError(
              isApiError(err) ? err.message : 'Gagal memperbarui peran.',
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
          message: `Peran "${values.name}" berhasil dibuat.`,
        });
      },
      onError: (err) => {
        setModalError(
          isApiError(err) ? err.message : 'Gagal membuat peran baru.',
        );
      },
    });
  };

  const handleConfirmDelete = () => {
    if (!deletingRole) return;
    const roleName = deletingRole.name;

    deleteMutation.mutate(deletingRole.id, {
      onSuccess: () => {
        setDeletingRole(null);
        setFeedback({
          variant: 'success',
          message: `Peran "${roleName}" berhasil dihapus.`,
        });
      },
      onError: (err) => {
        setDeletingRole(null);
        setFeedback({
          variant: 'error',
          message: isApiError(err) ? err.message : 'Gagal menghapus peran.',
        });
      },
    });
  };

  const isLoading = rolesLoading || permissionsLoading;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Peran &amp; Matriks Izin (RBAC)
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Kelola peran kolaborator dan tentukan hak akses baca, tambah, ubah,
            serta hapus untuk setiap modul admin.
          </p>
        </div>

        {canCreate ? (
          <button
            type="button"
            onClick={openCreateModal}
            className={`${buttonPrimaryCls} w-full shrink-0 sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Peran</span>
          </button>
        ) : null}
      </header>

      {feedback ? (
        <StatusBanner
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      {isLoading ? (
        <DashboardListSkeleton rows={4} />
      ) : rolesError ? (
        <div className="space-y-4">
          <StatusBanner
            variant="error"
            message={
              isApiError(rolesErrorObj)
                ? rolesErrorObj.message
                : 'Gagal memuat daftar peran.'
            }
          />
          <button
            type="button"
            onClick={() => void refetchRoles()}
            className={buttonSecondaryCls}
          >
            Muat Ulang Data
          </button>
        </div>
      ) : roles.length === 0 ? (
        <DashboardEmptyState
          title="Belum ada peran"
          description="Tambahkan peran baru untuk mengatur pembagian akses admin studio."
          action={
            canCreate ? (
              <button
                type="button"
                onClick={openCreateModal}
                className={buttonPrimaryCls}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Peran</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
          {roles.map((role) => {
            const deleteDisabled = role.is_system || role.user_count > 0;
            const deleteTitle = role.is_system
              ? 'Peran sistem bawaan tidak dapat dihapus.'
              : role.user_count > 0
                ? 'Lepaskan peran ini dari seluruh pengguna terlebih dahulu.'
                : undefined;

            return (
              <div
                key={role.id}
                className="flex flex-col justify-between gap-4 p-4 sm:px-5 sm:py-4 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-ink">
                      {role.name}
                    </h2>
                    <code className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                      {role.code}
                    </code>
                    {role.is_system ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-medium text-primary-ink">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>Sistem</span>
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        role.is_active
                          ? 'bg-success-soft text-success'
                          : 'bg-surface-subtle text-ink-muted'
                      }`}
                    >
                      {role.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  {role.description ? (
                    <p className="max-w-2xl text-sm text-ink-muted">
                      {role.description}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {role.code === 'super_admin'
                          ? 'Semua izin (*)'
                          : `${role.permission_count} izin`}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{role.user_count} pengguna</span>
                    </span>
                  </div>
                </div>

                {canUpdate || canDelete ? (
                  <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
                    {canUpdate ? (
                      <button
                        type="button"
                        disabled={loadingRoleId === role.id}
                        onClick={() => void openEditModal(role)}
                        className={buttonSecondaryCls}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {loadingRoleId === role.id ? 'Memuat...' : 'Ubah & Izin'}
                        </span>
                      </button>
                    ) : null}
                    {canDelete ? (
                      <button
                        type="button"
                        disabled={deleteDisabled}
                        title={deleteTitle}
                        onClick={() => setDeletingRole(role)}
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
          })}
        </div>
      )}

      <RoleFormModal
        key={editingRole?.id ?? (modalOpen ? 'create-role' : 'closed-role')}
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingRole(null);
        }}
        editingRole={editingRole}
        permissions={permissions}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        serverError={modalError}
        onSubmitValues={handleSubmitForm}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingRole)}
        onClose={() => setDeletingRole(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Peran Admin"
        itemName={deletingRole?.name ?? ''}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}

export function RolesPage() {
  const { can } = useAdminSession();

  if (!can('roles:read')) {
    return <AccessDeniedView requiredPermission="roles:read" />;
  }

  return (
    <RolesPageContent
      canCreate={can('roles:create')}
      canUpdate={can('roles:update')}
      canDelete={can('roles:delete')}
    />
  );
}
