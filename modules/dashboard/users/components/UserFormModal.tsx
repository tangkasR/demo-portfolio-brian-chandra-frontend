'use client';

import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import type { AdminRoleSummaryRow } from '@/modules/dashboard/roles/roles.schema';
import {
  createUserFormSchema,
  updateUserFormSchema,
  type AdminUserRecord,
  type UserFormValues,
} from '@/modules/dashboard/users/users.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  helperTextCls,
  inputCls,
  labelCls,
} from '@/utils/form-styles';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingUser: AdminUserRecord | null;
  roles: AdminRoleSummaryRow[];
  canAssignSuperAdmin: boolean;
  isEditingSelf: boolean;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitValues: (values: UserFormValues) => void;
}

export function UserFormModal({
  isOpen,
  onClose,
  editingUser,
  roles,
  canAssignSuperAdmin,
  isEditingSelf,
  isSubmitting,
  serverError,
  onSubmitValues,
}: UserFormModalProps) {
  const isEditing = Boolean(editingUser);

  const [values, setValues] = useState<UserFormValues>(() => ({
    username: editingUser?.username ?? '',
    password: '',
    full_name: editingUser?.full_name ?? '',
    email: editingUser?.email ?? '',
    is_active: editingUser?.is_active ?? true,
    is_super_admin: editingUser?.is_super_admin ?? false,
    role_ids: editingUser?.roles.map((r) => r.id) ?? [],
  }));

  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<
      Record<'username' | 'password' | 'full_name' | 'email' | 'role_ids', string>
    >
  >({});

  const toggleRole = (roleId: string) => {
    setValues((prev) => {
      const next = new Set(prev.role_ids);
      if (next.has(roleId)) {
        next.delete(roleId);
      } else {
        next.add(roleId);
      }
      return { ...prev, role_ids: Array.from(next) };
    });
    if (fieldErrors.role_ids) {
      setFieldErrors((prev) => ({ ...prev, role_ids: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = isEditing
      ? updateUserFormSchema.safeParse({
          full_name: values.full_name,
          email: values.email,
          is_active: values.is_active,
          is_super_admin: values.is_super_admin,
          role_ids: values.role_ids,
        })
      : createUserFormSchema.safeParse(values);

    if (!parsed.success) {
      const nextErrors: Partial<
        Record<
          'username' | 'password' | 'full_name' | 'email' | 'role_ids',
          string
        >
      > = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === 'username' ||
            key === 'password' ||
            key === 'full_name' ||
            key === 'email' ||
            key === 'role_ids') &&
          !nextErrors[key]
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    onSubmitValues({
      username: values.username.trim(),
      password: values.password,
      full_name: parsed.data.full_name,
      email: parsed.data.email,
      is_active: parsed.data.is_active,
      is_super_admin: parsed.data.is_super_admin,
      role_ids: parsed.data.role_ids,
    });
  };

  const selectableRoles = roles.filter(
    (role) => role.is_active || values.role_ids.includes(role.id),
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      closeOnBackdrop={!isSubmitting}
      closeOnEscape={!isSubmitting}
      size="md"
      title={
        isEditing
          ? `Ubah Pengguna — ${editingUser?.username}`
          : 'Tambah Pengguna Admin Baru'
      }
      description="Tetapkan identitas akun admin beserta peran aksesnya pada dasbor."
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className={buttonSecondaryCls}
          >
            Batal
          </button>
          <button
            type="submit"
            form="admin-user-form"
            disabled={isSubmitting}
            className={buttonPrimaryCls}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>{isEditing ? 'Simpan Perubahan' : 'Buat Pengguna'}</span>
            )}
          </button>
        </>
      }
    >
      <form
        id="admin-user-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {serverError ? <StatusBanner variant="error" message={serverError} /> : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="user-username" className={labelCls}>
              Nama Pengguna (Username) *
            </label>
            <input
              id="user-username"
              type="text"
              value={values.username}
              disabled={isEditing || isSubmitting}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, username: e.target.value }));
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({ ...prev, username: undefined }));
                }
              }}
              placeholder="Contoh: nadia.editor"
              className={inputCls}
            />
            {isEditing ? (
              <p className={helperTextCls}>Username tidak dapat diubah.</p>
            ) : null}
            {fieldErrors.username ? (
              <p className={errorCls}>{fieldErrors.username}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="user-fullname" className={labelCls}>
              Nama Lengkap
            </label>
            <input
              id="user-fullname"
              type="text"
              value={values.full_name}
              disabled={isSubmitting}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, full_name: e.target.value }));
                if (fieldErrors.full_name) {
                  setFieldErrors((prev) => ({ ...prev, full_name: undefined }));
                }
              }}
              placeholder="Contoh: Nadia Putri"
              className={inputCls}
            />
            {fieldErrors.full_name ? (
              <p className={errorCls}>{fieldErrors.full_name}</p>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="user-email" className={labelCls}>
            Email (Opsional)
          </label>
          <input
            id="user-email"
            type="email"
            value={values.email}
            disabled={isSubmitting}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, email: e.target.value }));
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            placeholder="nama@studio.id"
            className={inputCls}
          />
          {fieldErrors.email ? <p className={errorCls}>{fieldErrors.email}</p> : null}
        </div>

        {!isEditing ? (
          <div>
            <label htmlFor="user-password" className={labelCls}>
              Kata Sandi Awal *
            </label>
            <div className="relative">
              <input
                id="user-password"
                type={showPassword ? 'text' : 'password'}
                value={values.password}
                disabled={isSubmitting}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, password: e.target.value }));
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                placeholder="Minimal 8 karakter"
                className={`${inputCls} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? 'Sembunyikan kata sandi'
                    : 'Tampilkan kata sandi'
                }
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password ? (
              <p className={errorCls}>{fieldErrors.password}</p>
            ) : null}
          </div>
        ) : null}

        <div className="space-y-2.5 border-t border-border pt-3">
          <p className="text-sm font-medium text-ink">
            Peran Pengguna {values.is_super_admin ? '(Opsional untuk Super Admin)' : '*'}
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {selectableRoles.map((role) => {
              const checked = values.role_ids.includes(role.id);
              const disabledSuperRole =
                role.code === 'super_admin' && !canAssignSuperAdmin;

              return (
                <label
                  key={role.id}
                  className={`flex items-start gap-2.5 rounded-[var(--radius-sm)] border p-3 text-xs transition-colors ${
                    checked
                      ? 'border-primary/45 bg-primary-soft/45'
                      : 'border-border bg-surface-subtle/40'
                  } ${
                    disabledSuperRole
                      ? 'cursor-not-allowed opacity-60'
                      : 'cursor-pointer'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabledSuperRole || isSubmitting}
                    onChange={() => toggleRole(role.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{role.name}</p>
                    <p className="font-mono text-[10px] text-ink-muted">
                      {role.code}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
          {fieldErrors.role_ids ? (
            <p className={errorCls}>{fieldErrors.role_ids}</p>
          ) : null}
        </div>

        <div className="space-y-2 border-t border-border pt-3">
          <label
            className={`flex items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink ${
              isEditingSelf ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
            }`}
          >
            <input
              type="checkbox"
              checked={values.is_active}
              disabled={isEditingSelf || isSubmitting}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, is_active: e.target.checked }))
              }
              className="h-4 w-4 accent-primary"
            />
            <span>
              Akun aktif (dapat masuk ke dasbor)
              {isEditingSelf ? ' — tidak dapat menonaktifkan akun sendiri' : ''}
            </span>
          </label>

          {canAssignSuperAdmin ? (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={values.is_super_admin}
                disabled={isSubmitting}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    is_super_admin: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-primary"
              />
              <Shield className="h-4 w-4 text-primary-ink" aria-hidden="true" />
              <span>Berikan hak Super Admin penuh (*)</span>
            </label>
          ) : null}
        </div>
      </form>
    </Modal>
  );
}
