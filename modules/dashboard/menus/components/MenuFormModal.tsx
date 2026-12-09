'use client';

import { createElement, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import {
  MENU_ICON_OPTIONS,
  getMenuIcon,
  type MenuIconKey,
  type MenuType,
} from '@/lib/rbac';
import {
  validateMenuForm,
  type AdminMenuConfigNode,
  type MenuFormValues,
} from '@/modules/dashboard/menus/menus.schema';
import type {
  AdminRoleSummaryRow,
  PermissionItem,
} from '@/modules/dashboard/roles/roles.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  helperTextCls,
  inputCls,
  labelCls,
  numberInputCls,
  selectCls,
} from '@/utils/form-styles';

interface MenuFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingMenu: AdminMenuConfigNode | null;
  rootMenus: AdminMenuConfigNode[];
  permissions: PermissionItem[];
  roles: AdminRoleSummaryRow[];
  defaultSortOrder: number;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitValues: (values: MenuFormValues) => void;
}

export function MenuFormModal({
  isOpen,
  onClose,
  editingMenu,
  rootMenus,
  permissions,
  roles,
  defaultSortOrder,
  isSubmitting,
  serverError,
  onSubmitValues,
}: MenuFormModalProps) {
  const isEditing = Boolean(editingMenu);
  const isSystem = Boolean(editingMenu?.is_system);
  const hasChildren = (editingMenu?.children.length ?? 0) > 0;

  const [values, setValues] = useState<MenuFormValues>(() => ({
    menu_key: editingMenu?.menu_key ?? '',
    parent_id: editingMenu?.parent_id ?? null,
    label: editingMenu?.label ?? '',
    icon_key: editingMenu?.icon_key ?? 'folder',
    menu_type: editingMenu?.menu_type ?? 'item',
    route_path: editingMenu?.route_path ?? '',
    open_in_new_tab: editingMenu?.open_in_new_tab ?? false,
    required_permission_code: editingMenu?.required_permission_code ?? '',
    sort_order: editingMenu?.sort_order ?? defaultSortOrder,
    is_visible: editingMenu?.is_visible ?? true,
    role_ids: editingMenu?.roles.map((r) => r.id) ?? [],
  }));

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<'menu_key' | 'label' | 'route_path' | 'sort_order', string>>
  >({});

  const selectableParentRoots = rootMenus.filter(
    (root) => root.id !== editingMenu?.id && root.menu_type === 'group',
  );

  const canChooseParent =
    values.menu_type !== 'group' && !hasChildren;

  const toggleRoleScope = (roleId: string) => {
    setValues((prev) => {
      const next = new Set(prev.role_ids);
      if (next.has(roleId)) {
        next.delete(roleId);
      } else {
        next.add(roleId);
      }
      return { ...prev, role_ids: Array.from(next) };
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const errors = validateMenuForm(values, { isEditing, isSystem });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    onSubmitValues({
      ...values,
      menu_key: values.menu_key.trim(),
      label: values.label.trim(),
      route_path: values.menu_type === 'group' ? '' : values.route_path.trim(),
      parent_id: canChooseParent ? values.parent_id : null,
      open_in_new_tab:
        values.menu_type === 'group' ? false : values.open_in_new_tab,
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
      title={
        isEditing
          ? `Ubah Menu — ${editingMenu?.label}`
          : 'Tambah Menu / Grup Baru'
      }
      description="Sesuaikan nama tampilan, ikon, posisi grup, izin akses, serta peran yang dapat melihat menu ini."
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
            form="menu-config-form"
            disabled={isSubmitting}
            className={buttonPrimaryCls}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>{isEditing ? 'Simpan Perubahan' : 'Buat Menu'}</span>
            )}
          </button>
        </>
      }
    >
      <form
        id="menu-config-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {serverError ? <StatusBanner variant="error" message={serverError} /> : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="menu-label" className={labelCls}>
              Nama Tampilan Menu *
            </label>
            <input
              id="menu-label"
              type="text"
              value={values.label}
              disabled={isSubmitting}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, label: e.target.value }));
                if (fieldErrors.label) {
                  setFieldErrors((prev) => ({ ...prev, label: undefined }));
                }
              }}
              placeholder="Contoh: Karya & Galeri"
              className={inputCls}
            />
            {fieldErrors.label ? (
              <p className={errorCls}>{fieldErrors.label}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="menu-key" className={labelCls}>
              Kunci Menu (`menu_key`) *
            </label>
            <input
              id="menu-key"
              type="text"
              value={values.menu_key}
              disabled={isEditing || isSubmitting}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  menu_key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''),
                }));
                if (fieldErrors.menu_key) {
                  setFieldErrors((prev) => ({ ...prev, menu_key: undefined }));
                }
              }}
              placeholder="Contoh: drive_raw_archive"
              className={inputCls}
            />
            <p className={helperTextCls}>
              {isEditing
                ? 'Kunci sistem bersifat tetap.'
                : 'Huruf kecil, angka, dan garis bawah.'}
            </p>
            {fieldErrors.menu_key ? (
              <p className={errorCls}>{fieldErrors.menu_key}</p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="menu-type" className={labelCls}>
              Tipe Menu
            </label>
            <select
              id="menu-type"
              value={values.menu_type}
              disabled={isEditing || isSubmitting}
              onChange={(e) => {
                const nextType = e.target.value as MenuType;
                setValues((prev) => ({
                  ...prev,
                  menu_type: nextType,
                  parent_id: nextType === 'group' ? null : prev.parent_id,
                  route_path: nextType === 'group' ? '' : prev.route_path,
                  open_in_new_tab: nextType === 'external',
                }));
              }}
              className={selectCls}
            >
              <option value="item">Item Halaman Internal</option>
              <option value="group">Grup (Folder Parent)</option>
              <option value="external">Tautan Eksternal</option>
            </select>
          </div>

          <div>
            <label htmlFor="menu-parent" className={labelCls}>
              Grup Induk (Parent)
            </label>
            <select
              id="menu-parent"
              value={canChooseParent ? (values.parent_id ?? '') : ''}
              disabled={!canChooseParent || isSubmitting}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  parent_id: e.target.value || null,
                }))
              }
              className={selectCls}
            >
              <option value="">Root (Menu Utama Level 1)</option>
              {selectableParentRoots.map((root) => (
                <option key={root.id} value={root.id}>
                  Di dalam Grup: {root.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="menu-sort-order" className={labelCls}>
              Urutan (`sort_order`)
            </label>
            <input
              id="menu-sort-order"
              type="number"
              min={0}
              step={1}
              value={values.sort_order}
              disabled={isSubmitting}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  sort_order: Number.parseInt(e.target.value || '0', 10) || 0,
                }))
              }
              className={numberInputCls}
            />
            {fieldErrors.sort_order ? (
              <p className={errorCls}>{fieldErrors.sort_order}</p>
            ) : null}
          </div>
        </div>

        {values.menu_type !== 'group' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="menu-route-path" className={labelCls}>
                {values.menu_type === 'external'
                  ? 'URL Tujuan (https://...) *'
                  : 'Rute Halaman (/dashboard/...) *'}
              </label>
              <input
                id="menu-route-path"
                type="text"
                value={values.route_path}
                disabled={isSystem || isSubmitting}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, route_path: e.target.value }));
                  if (fieldErrors.route_path) {
                    setFieldErrors((prev) => ({ ...prev, route_path: undefined }));
                  }
                }}
                placeholder={
                  values.menu_type === 'external'
                    ? 'https://drive.google.com/...'
                    : '/dashboard/projects'
                }
                className={inputCls}
              />
              {isSystem ? (
                <p className={helperTextCls}>
                  Rute menu bawaan sistem dipertahankan oleh backend.
                </p>
              ) : null}
              {fieldErrors.route_path ? (
                <p className={errorCls}>{fieldErrors.route_path}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="menu-permission" className={labelCls}>
                Izin Wajib (`required_permission_code`)
              </label>
              <select
                id="menu-permission"
                value={values.required_permission_code}
                disabled={isSubmitting}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    required_permission_code: e.target.value,
                  }))
                }
                className={selectCls}
              >
                <option value="">Tanpa izin spesifik (bebas / via role)</option>
                {permissions.map((perm) => (
                  <option key={perm.id} value={perm.code}>
                    {perm.code} — {perm.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className={labelCls}>Pilih Ikon Lucide</span>
            <span className="inline-flex items-center gap-1.5 rounded bg-surface-subtle px-2 py-0.5 text-xs text-ink">
              {createElement(getMenuIcon(values.icon_key), {
                className: 'h-3.5 w-3.5 text-primary-ink',
                'aria-hidden': true,
              })}
              <code>{values.icon_key}</code>
            </span>
          </div>

          <div className="grid max-h-44 grid-cols-3 gap-2 overflow-y-auto rounded-[var(--radius-sm)] border border-border bg-surface-subtle/40 p-2.5 sm:grid-cols-4 md:grid-cols-6">
            {MENU_ICON_OPTIONS.map((option) => {
              const Icon = getMenuIcon(option.key);
              const selected = values.icon_key === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    setValues((prev) => ({
                      ...prev,
                      icon_key: option.key as MenuIconKey,
                    }))
                  }
                  className={`flex flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] border px-2 py-2 text-center text-[11px] transition-colors ${
                    selected
                      ? 'border-primary bg-primary-soft font-semibold text-primary-ink'
                      : 'border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="w-full truncate">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink">
            <input
              type="checkbox"
              checked={values.is_visible}
              disabled={isSubmitting}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, is_visible: e.target.checked }))
              }
              className="h-4 w-4 accent-primary"
            />
            <span>Tampilkan di bilah samping</span>
          </label>

          {values.menu_type !== 'group' ? (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={values.open_in_new_tab}
                disabled={isSubmitting}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    open_in_new_tab: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-primary"
              />
              <span>Buka di tab baru</span>
            </label>
          ) : null}
        </div>

        <div className="space-y-2 border-t border-border pt-3">
          <p className="text-sm font-medium text-ink">
            Pembatasan Peran Khusus (Opsional)
          </p>
          <p className="text-xs text-ink-muted">
            Jika tidak ada peran yang dicentang, menu muncul untuk semua pengguna
            yang memenuhi izin wajibnya.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {roles.map((role) => {
              const checked = values.role_ids.includes(role.id);
              return (
                <label
                  key={role.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border px-3 py-2 text-xs transition-colors ${
                    checked
                      ? 'border-primary/45 bg-primary-soft/45 font-medium text-ink'
                      : 'border-border bg-surface-subtle/40 text-ink-muted'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={isSubmitting}
                    onChange={() => toggleRoleScope(role.id)}
                    className="h-4 w-4 shrink-0 accent-primary"
                  />
                  <span className="truncate">{role.name}</span>
                </label>
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
}
