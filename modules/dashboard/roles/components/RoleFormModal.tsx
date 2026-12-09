'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { CheckSquare, Loader2, Shield, Square } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import {
  RESOURCE_LABELS,
  createRoleFormSchema,
  updateRoleFormSchema,
  type AdminRoleDetail,
  type PermissionItem,
  type RoleFormValues,
} from '@/modules/dashboard/roles/roles.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  helperTextCls,
  inputCls,
  labelCls,
  textareaCls,
} from '@/utils/form-styles';

interface RoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingRole: AdminRoleDetail | null;
  permissions: PermissionItem[];
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitValues: (values: RoleFormValues) => void;
}

export function RoleFormModal({
  isOpen,
  onClose,
  editingRole,
  permissions,
  isSubmitting,
  serverError,
  onSubmitValues,
}: RoleFormModalProps) {
  const isEditing = Boolean(editingRole);
  const isSystemRole = Boolean(editingRole?.is_system);
  const isLockedSuperAdmin =
    isSystemRole && editingRole?.code === 'super_admin';

  const [values, setValues] = useState<RoleFormValues>(() => ({
    code: editingRole?.code ?? '',
    name: editingRole?.name ?? '',
    description: editingRole?.description ?? '',
    is_active: editingRole?.is_active ?? true,
    permission_codes: isLockedSuperAdmin
      ? permissions.map((p) => p.code)
      : (editingRole?.permission_codes ?? []),
  }));

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<'code' | 'name' | 'description', string>>
  >({});

  const groupedPermissions = useMemo(() => {
    const groups = new Map<string, PermissionItem[]>();
    for (const perm of permissions) {
      const existing = groups.get(perm.resource);
      if (existing) {
        existing.push(perm);
      } else {
        groups.set(perm.resource, [perm]);
      }
    }
    return Array.from(groups.entries()).map(([resource, items]) => ({
      resource,
      label: RESOURCE_LABELS[resource] || resource,
      items,
    }));
  }, [permissions]);

  const selectedSet = useMemo(
    () => new Set(values.permission_codes),
    [values.permission_codes],
  );

  const togglePermission = (code: string) => {
    if (isLockedSuperAdmin) return;
    setValues((prev) => {
      const next = new Set(prev.permission_codes);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return { ...prev, permission_codes: Array.from(next) };
    });
  };

  const toggleResourceGroup = (items: PermissionItem[]) => {
    if (isLockedSuperAdmin) return;
    const allSelected = items.every((item) => selectedSet.has(item.code));
    setValues((prev) => {
      const next = new Set(prev.permission_codes);
      for (const item of items) {
        if (allSelected) {
          next.delete(item.code);
        } else {
          next.add(item.code);
        }
      }
      return { ...prev, permission_codes: Array.from(next) };
    });
  };

  const toggleAllPermissions = () => {
    if (isLockedSuperAdmin) return;
    const allSelected =
      permissions.length > 0 &&
      permissions.every((p) => selectedSet.has(p.code));
    setValues((prev) => ({
      ...prev,
      permission_codes: allSelected ? [] : permissions.map((p) => p.code),
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = isEditing
      ? updateRoleFormSchema.safeParse({
          name: values.name,
          description: values.description,
          is_active: values.is_active,
          permission_codes: values.permission_codes,
        })
      : createRoleFormSchema.safeParse(values);

    if (!parsed.success) {
      const nextErrors: Partial<Record<'code' | 'name' | 'description', string>> =
        {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === 'code' || key === 'name' || key === 'description') &&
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
      code: values.code.trim(),
      name: parsed.data.name,
      description: parsed.data.description,
      is_active: parsed.data.is_active,
      permission_codes: parsed.data.permission_codes,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      closeOnBackdrop={!isSubmitting}
      closeOnEscape={!isSubmitting}
      size="lg"
      title={isEditing ? `Ubah Peran — ${editingRole?.name}` : 'Tambah Peran Baru'}
      description="Atur identitas peran serta hak akses spesifik pada masing-masing modul CMS."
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
            form="role-form"
            disabled={isSubmitting}
            className={buttonPrimaryCls}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>{isEditing ? 'Simpan Perubahan' : 'Buat Peran'}</span>
            )}
          </button>
        </>
      }
    >
      <form id="role-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        {serverError ? <StatusBanner variant="error" message={serverError} /> : null}

        {isLockedSuperAdmin ? (
          <StatusBanner
            variant="warning"
            message="Peran sistem Super Admin selalu memiliki seluruh izin (*) dan selalu aktif. Anda tetap dapat menyesuaikan nama tampilan serta deskripsinya."
          />
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="role-code" className={labelCls}>
              Kode Peran (Slug) *
            </label>
            <input
              id="role-code"
              type="text"
              value={values.code}
              disabled={isEditing || isSubmitting}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  code: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''),
                }))
              }
              placeholder="Contoh: gallery_assistant"
              className={inputCls}
            />
            <p className={helperTextCls}>
              {isEditing
                ? 'Kode peran bersifat tetap setelah dibuat.'
                : 'Huruf kecil, angka, dan garis bawah (mis. content_editor).'}
            </p>
            {fieldErrors.code ? <p className={errorCls}>{fieldErrors.code}</p> : null}
          </div>

          <div>
            <label htmlFor="role-name" className={labelCls}>
              Nama Tampilan Peran *
            </label>
            <input
              id="role-name"
              type="text"
              value={values.name}
              disabled={isSubmitting}
              onChange={(e) => {
                const next = e.target.value;
                setValues((prev) => ({ ...prev, name: next }));
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder="Contoh: Asisten Galeri"
              className={inputCls}
            />
            {fieldErrors.name ? <p className={errorCls}>{fieldErrors.name}</p> : null}
          </div>
        </div>

        <div>
          <label htmlFor="role-description" className={labelCls}>
            Deskripsi Singkat
          </label>
          <textarea
            id="role-description"
            value={values.description}
            disabled={isSubmitting}
            onChange={(e) => {
              const next = e.target.value;
              setValues((prev) => ({ ...prev, description: next }));
              if (fieldErrors.description) {
                setFieldErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            placeholder="Jelaskan tanggung jawab dan batasan akses peran ini..."
            className={`${textareaCls} min-h-[78px]`}
          />
          {fieldErrors.description ? (
            <p className={errorCls}>{fieldErrors.description}</p>
          ) : null}
        </div>

        {!isSystemRole ? (
          <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink">
            <input
              type="checkbox"
              checked={values.is_active}
              disabled={isSubmitting}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, is_active: e.target.checked }))
              }
              className="h-4 w-4 accent-primary"
            />
            <span>Peran aktif dan dapat ditetapkan ke pengguna admin</span>
          </label>
        ) : null}

        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Shield className="h-4 w-4 text-primary-ink" aria-hidden="true" />
                <span>
                  Matriks Izin ({values.permission_codes.length} dari{' '}
                  {permissions.length} dipilih)
                </span>
              </h3>
              <p className="text-xs text-ink-muted">
                Pilih tindakan yang diizinkan per modul.
              </p>
            </div>

            {!isLockedSuperAdmin && permissions.length > 0 ? (
              <button
                type="button"
                onClick={toggleAllPermissions}
                disabled={isSubmitting}
                className={buttonSecondaryCls}
              >
                {permissions.every((p) => selectedSet.has(p.code))
                  ? 'Kosongkan Semua'
                  : 'Pilih Semua Izin'}
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {groupedPermissions.map((group) => {
              const groupAllChecked = group.items.every((item) =>
                selectedSet.has(item.code),
              );
              const groupCount = group.items.filter((item) =>
                selectedSet.has(item.code),
              ).length;

              return (
                <div
                  key={group.resource}
                  className="rounded-[var(--radius-sm)] border border-border bg-surface-subtle/40 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border/80 pb-2">
                    <span className="text-xs font-semibold text-ink">
                      {group.label}{' '}
                      <span className="font-normal tabular-nums text-ink-muted">
                        ({groupCount}/{group.items.length})
                      </span>
                    </span>
                    {!isLockedSuperAdmin ? (
                      <button
                        type="button"
                        onClick={() => toggleResourceGroup(group.items)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-primary-ink hover:underline"
                      >
                        {groupAllChecked ? (
                          <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Square className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{groupAllChecked ? 'Lepas' : 'Semua'}</span>
                      </button>
                    ) : null}
                  </div>

                  <div className="mt-2.5 space-y-2">
                    {group.items.map((perm) => {
                      const checked = selectedSet.has(perm.code);
                      return (
                        <label
                          key={perm.id}
                          className={`flex items-start gap-2.5 text-xs ${
                            isLockedSuperAdmin ? 'cursor-default opacity-85' : 'cursor-pointer'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={isLockedSuperAdmin || isSubmitting}
                            onChange={() => togglePermission(perm.code)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-ink">{perm.label}</p>
                            <code className="font-mono text-[10px] text-ink-muted">
                              {perm.code}
                            </code>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
}
