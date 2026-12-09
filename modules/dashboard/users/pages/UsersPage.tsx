'use client';

import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Mail,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
} from 'lucide-react';
import { useAdminSession } from '@/components/AdminSessionProvider';
import {
  AccessDeniedView,
  ConfirmDeleteModal,
  DashboardEmptyState,
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import { useAdminRolesQuery } from '@/modules/dashboard/roles/roles.hooks';
import { formatIndonesianDateTime } from '@/modules/dashboard/share-links/share-links.schema';
import { ResetPasswordModal } from '@/modules/dashboard/users/components/ResetPasswordModal';
import { UserFormModal } from '@/modules/dashboard/users/components/UserFormModal';
import {
  useAdminUsersQuery,
  useCreateUserMutation,
  useDeleteUserMutation,
  useResetUserPasswordMutation,
  useUpdateUserMutation,
} from '@/modules/dashboard/users/users.hooks';
import type {
  AdminUserRecord,
  UserFormValues,
} from '@/modules/dashboard/users/users.schema';
import {
  buttonDangerSubtleCls,
  buttonPrimaryCls,
  buttonSecondaryCls,
  inputCls,
} from '@/utils/form-styles';

type StatusFilter = 'all' | 'active' | 'inactive';

const PAGE_LIMIT = 15;

function UsersPageContent({
  canCreate,
  canUpdate,
  canDelete,
  canAssignSuperAdmin,
  currentAdminId,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canAssignSuperAdmin: boolean;
  currentAdminId: string;
}) {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const {
    data: pageData,
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminUsersQuery({
    page,
    limit: PAGE_LIMIT,
    search: appliedSearch,
    isActive: statusFilter,
  });

  const { data: roles = [] } = useAdminRolesQuery(canCreate || canUpdate);

  const createMutation = useCreateUserMutation();
  const updateMutation = useUpdateUserMutation();
  const resetPasswordMutation = useResetUserPasswordMutation();
  const deleteMutation = useDeleteUserMutation();

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const [resetTarget, setResetTarget] = useState<AdminUserRecord | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  const [deletingUser, setDeletingUser] = useState<AdminUserRecord | null>(
    null,
  );
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  if (isError && isApiError(error) && error.status === 403) {
    return <AccessDeniedView requiredPermission="users:read" />;
  }

  const users = pageData?.items ?? [];
  const meta = pageData?.meta ?? { page: 1, limit: PAGE_LIMIT, total: 0 };
  const totalPages = Math.max(1, Math.ceil(meta.total / meta.limit));

  const openCreateModal = () => {
    setEditingUser(null);
    setModalError(null);
    setFormModalOpen(true);
  };

  const openEditModal = (user: AdminUserRecord) => {
    setEditingUser(user);
    setModalError(null);
    setFormModalOpen(true);
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleSubmitForm = (values: UserFormValues) => {
    setModalError(null);

    if (editingUser) {
      updateMutation.mutate(
        {
          id: editingUser.id,
          canSetSuperAdmin: canAssignSuperAdmin,
          values: {
            full_name: values.full_name,
            email: values.email,
            is_active: values.is_active,
            is_super_admin: values.is_super_admin,
            role_ids: values.role_ids,
          },
        },
        {
          onSuccess: () => {
            setFormModalOpen(false);
            setEditingUser(null);
            setFeedback({
              variant: 'success',
              message: `Data pengguna "${editingUser.username}" berhasil diperbarui.`,
            });
          },
          onError: (err) => {
            setModalError(
              isApiError(err) ? err.message : 'Gagal memperbarui pengguna.',
            );
          },
        },
      );
      return;
    }

    createMutation.mutate(
      { values, canSetSuperAdmin: canAssignSuperAdmin },
      {
        onSuccess: (created) => {
          setFormModalOpen(false);
          setFeedback({
            variant: 'success',
            message: `Pengguna admin "${created.username}" berhasil ditambahkan.`,
          });
        },
        onError: (err) => {
          setModalError(
            isApiError(err) ? err.message : 'Gagal menambahkan pengguna baru.',
          );
        },
      },
    );
  };

  const handleResetPassword = (newPassword: string) => {
    if (!resetTarget) return;
    setResetError(null);

    resetPasswordMutation.mutate(
      { id: resetTarget.id, newPassword },
      {
        onSuccess: () => {
          const username = resetTarget.username;
          setResetTarget(null);
          setFeedback({
            variant: 'success',
            message: `Kata sandi untuk "${username}" berhasil direset dan sesi lamanya telah dicabut.`,
          });
        },
        onError: (err) => {
          setResetError(
            isApiError(err) ? err.message : 'Gagal mereset kata sandi.',
          );
        },
      },
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingUser) return;
    const deletedName = deletingUser.username;

    deleteMutation.mutate(deletingUser.id, {
      onSuccess: () => {
        setDeletingUser(null);
        setFeedback({
          variant: 'success',
          message: `Pengguna "${deletedName}" berhasil dihapus.`,
        });
      },
      onError: (err) => {
        setDeletingUser(null);
        setFeedback({
          variant: 'error',
          message: isApiError(err) ? err.message : 'Gagal menghapus pengguna.',
        });
      },
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Pengguna Admin
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Kelola akun pengelola dasbor, penetapan peran, status aktif, serta
            reset kata sandi sesi.
          </p>
        </div>

        {canCreate ? (
          <button
            type="button"
            onClick={openCreateModal}
            className={`${buttonPrimaryCls} w-full shrink-0 sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Pengguna</span>
          </button>
        ) : null}
      </header>

      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div
          role="group"
          aria-label="Filter status akun"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'active', label: 'Aktif' },
              { id: 'inactive', label: 'Nonaktif' },
            ] as const
          ).map((item) => {
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setStatusFilter(item.id);
                  setPage(1);
                }}
                aria-pressed={active}
                className={`inline-flex min-h-9 items-center rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full items-center gap-2 md:w-80"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari username, nama, email..."
              className={`${inputCls} pl-9`}
            />
          </div>
          <button type="submit" className={buttonSecondaryCls}>
            Cari
          </button>
        </form>
      </div>

      {feedback ? (
        <StatusBanner
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      {isLoading ? (
        <DashboardListSkeleton rows={4} />
      ) : isError ? (
        <div className="space-y-4">
          <StatusBanner
            variant="error"
            message={
              isApiError(error)
                ? error.message
                : 'Gagal memuat daftar pengguna admin.'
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
      ) : users.length === 0 ? (
        <DashboardEmptyState
          title="Pengguna tidak ditemukan"
          description={
            appliedSearch || statusFilter !== 'all'
              ? 'Tidak ada akun admin yang sesuai dengan pencarian atau filter status saat ini.'
              : 'Tambahkan akun admin pertama untuk mulai berkolaborasi di dasbor.'
          }
          action={
            appliedSearch || statusFilter !== 'all' ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setAppliedSearch('');
                  setStatusFilter('all');
                  setPage(1);
                }}
                className={buttonSecondaryCls}
              >
                Reset Filter
              </button>
            ) : canCreate ? (
              <button
                type="button"
                onClick={openCreateModal}
                className={buttonPrimaryCls}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Pengguna</span>
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
            {users.map((user) => {
              const isSelf = String(user.id) === currentAdminId;
              const targetLockedForNonSuper =
                user.is_super_admin && !canAssignSuperAdmin;

              return (
                <div
                  key={user.id}
                  className="flex flex-col justify-between gap-4 p-4 sm:px-5 sm:py-4 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-ink">
                        {user.full_name || user.username}
                      </h2>
                      <code className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                        @{user.username}
                      </code>
                      {isSelf ? (
                        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-ink">
                          Akun Anda
                        </span>
                      ) : null}
                      {user.is_super_admin ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-medium text-primary-ink">
                          <Shield className="h-3 w-3" aria-hidden="true" />
                          <span>Super Admin</span>
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          user.is_active
                            ? 'bg-success-soft text-success'
                            : 'bg-danger-soft text-danger'
                        }`}
                      >
                        {user.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                      {user.email ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{user.email}</span>
                        </span>
                      ) : null}
                      <span>
                        Login terakhir:{' '}
                        {user.last_login_at
                          ? formatIndonesianDateTime(user.last_login_at)
                          : 'Belum pernah login'}
                      </span>
                    </div>

                    {user.roles.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {user.roles.map((role) => (
                          <span
                            key={role.id}
                            className="rounded border border-border bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-ink"
                          >
                            {role.name}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {canUpdate || canDelete ? (
                    <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                      {canUpdate ? (
                        <>
                          <button
                            type="button"
                            disabled={targetLockedForNonSuper}
                            title={
                              targetLockedForNonSuper
                                ? 'Hanya Super Admin yang dapat mengubah akun Super Admin.'
                                : undefined
                            }
                            onClick={() => openEditModal(user)}
                            className={buttonSecondaryCls}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Ubah</span>
                          </button>
                          <button
                            type="button"
                            disabled={targetLockedForNonSuper}
                            onClick={() => {
                              setResetError(null);
                              setResetTarget(user);
                            }}
                            className={buttonSecondaryCls}
                          >
                            <KeyRound
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Reset Sandi</span>
                          </button>
                        </>
                      ) : null}
                      {canDelete ? (
                        <button
                          type="button"
                          disabled={isSelf || targetLockedForNonSuper}
                          title={
                            isSelf
                              ? 'Tidak dapat menghapus akun Anda sendiri.'
                              : targetLockedForNonSuper
                                ? 'Hanya Super Admin yang dapat menghapus akun Super Admin.'
                                : undefined
                          }
                          onClick={() => setDeletingUser(user)}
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

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <p className="text-xs tabular-nums text-ink-muted">
                Halaman {meta.page} dari {totalPages} ({meta.total} pengguna)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={meta.page <= 1}
                  className={buttonSecondaryCls}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={meta.page >= totalPages}
                  className={buttonSecondaryCls}
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      <UserFormModal
        key={editingUser?.id ?? (formModalOpen ? 'create-user' : 'closed-user')}
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingUser(null);
        }}
        editingUser={editingUser}
        roles={roles}
        canAssignSuperAdmin={canAssignSuperAdmin}
        isEditingSelf={Boolean(
          editingUser && String(editingUser.id) === currentAdminId,
        )}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        serverError={modalError}
        onSubmitValues={handleSubmitForm}
      />

      <ResetPasswordModal
        key={resetTarget?.id ?? 'reset-closed'}
        user={resetTarget}
        onClose={() => setResetTarget(null)}
        isSubmitting={resetPasswordMutation.isPending}
        serverError={resetError}
        onSubmitPassword={handleResetPassword}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Pengguna Admin"
        itemName={
          deletingUser ? `${deletingUser.username} (${deletingUser.full_name || '-'})` : ''
        }
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}

export function UsersPage() {
  const { admin, isSuperAdmin, can } = useAdminSession();

  if (!can('users:read')) {
    return <AccessDeniedView requiredPermission="users:read" />;
  }

  return (
    <UsersPageContent
      canCreate={can('users:create')}
      canUpdate={can('users:update')}
      canDelete={can('users:delete')}
      canAssignSuperAdmin={isSuperAdmin}
      currentAdminId={String(admin.id ?? '')}
    />
  );
}
