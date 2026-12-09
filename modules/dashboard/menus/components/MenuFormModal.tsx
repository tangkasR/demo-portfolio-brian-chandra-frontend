'use client';

import { createElement, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import {
  MENU_ICON_OPTIONS,
  getMenuIcon,
  type MenuIconKey,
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
  inputCls,
  labelCls,
  numberInputCls,
  selectCls,
} from '@/utils/form-styles';

interface MenuFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingMenu: AdminMenuConfigNode | null;
  isProtected: boolean;
  rootMenus: AdminMenuConfigNode[];
  permissions: PermissionItem[];
  roles: AdminRoleSummaryRow[];
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitValues: (values: MenuFormValues) => void;
}

export function MenuFormModal({
  isOpen,
  onClose,
  editingMenu,
  isProtected,
  rootMenus,
  permissions,
  roles,
  isSubmitting,
  serverError,
  onSubmitValues,
}: MenuFormModalProps) {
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
    sort_order: editingMenu?.sort_order ?? 10,
    is_visible: isProtected ? true : (editingMenu?.is_visible ?? true),
    role_ids: editingMenu?.roles.map((r) => r.id) ?? [],
  }));

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<'menu_key' | 'label' | 'route_path' | 'sort_order', string>>
  >({});

  const selectableParentRoots = rootMenus.filter(
    (root) => root.id !== editingMenu?.id && root.menu_type === 'group',
  );

  const canChooseParent =
    !isProtected &&
    values.menu_type !== 'group' &&
    !hasChildren &&
    selectableParentRoots.length > 0;

  const showRouteField = !isSystem && values.menu_type !== 'group';
  const showPermissionField = !isProtected && values.menu_type !== 'group';

  const activeIconLabel =
    MENU_ICON_OPTIONS.find((opt) => opt.key === values.icon_key)?.label ??
    values.icon_key;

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

    const errors = validateMenuForm(values, { isEditing: true, isSystem });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    onSubmitValues({
      ...values,
      label: values.label.trim(),
      route_path: values.menu_type === 'group' ? '' : values.route_path.trim(),
      parent_id:
        values.menu_type === 'group'
          ? null
          : isProtected
            ? (editingMenu?.parent_id ?? null)
            : canChooseParent
              ? values.parent_id
              : (editingMenu?.parent_id ?? null),
      open_in_new_tab:
        values.menu_type === 'external' ? values.open_in_new_tab : false,
      is_visible: isProtected ? true : values.is_visible,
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
      title={`Ubah Menu — ${editingMenu?.label ?? ''}`}
      description={
        isProtected
          ? 'Sesuaikan nama tampilan, ikon, atau urutan menu penting ini. Menu ini selalu tampil dan aktif.'
          : 'Sesuaikan nama tampilan, ikon, urutan tampil, visibilitas, serta pembatasan peran untuk menu ini.'
      }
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
              <span>Simpan Perubahan</span>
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
            <label htmlFor="menu-sort-order" className={labelCls}>
              Urutan Tampil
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

        {canChooseParent || showPermissionField ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {canChooseParent ? (
              <div>
                <label htmlFor="menu-parent" className={labelCls}>
                  Grup Induk
                </label>
                <select
                  id="menu-parent"
                  value={values.parent_id ?? ''}
                  disabled={isSubmitting}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      parent_id: e.target.value || null,
                    }))
                  }
                  className={selectCls}
                >
                  <option value="">Menu Utama (Level 1)</option>
                  {selectableParentRoots.map((root) => (
                    <option key={root.id} value={root.id}>
                      Di dalam Grup: {root.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {showPermissionField ? (
              <div>
                <label htmlFor="menu-permission" className={labelCls}>
                  Hak Akses Menu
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
                  <option value="">Terbuka (sesuai pilihan peran)</option>
                  {permissions.map((perm) => (
                    <option key={perm.id} value={perm.code}>
                      {perm.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>
        ) : null}

        {showRouteField ? (
          <div>
            <label htmlFor="menu-route-path" className={labelCls}>
              {values.menu_type === 'external'
                ? 'URL Tujuan (https://...) *'
                : 'Rute Halaman *'}
            </label>
            <input
              id="menu-route-path"
              type="text"
              value={values.route_path}
              disabled={isSubmitting}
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
            {fieldErrors.route_path ? (
              <p className={errorCls}>{fieldErrors.route_path}</p>
            ) : null}
          </div>
        ) : null}

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className={labelCls}>Pilih Ikon</span>
            <span className="inline-flex items-center gap-1.5 rounded bg-surface-subtle px-2.5 py-1 text-xs font-medium text-ink">
              {createElement(getMenuIcon(values.icon_key), {
                className: 'h-3.5 w-3.5 text-primary-ink',
                'aria-hidden': true,
              })}
              <span>{activeIconLabel}</span>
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

        {!isProtected || values.menu_type === 'external' ? (
          <div className="flex flex-wrap gap-3">
            {!isProtected ? (
              <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={values.is_visible}
                  disabled={isSubmitting}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      is_visible: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-primary"
                />
                <span>Tampilkan di bilah samping</span>
              </label>
            ) : null}

            {values.menu_type === 'external' ? (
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
        ) : null}

        {!isProtected && roles.length > 0 ? (
          <div className="space-y-2 border-t border-border pt-3">
            <p className="text-sm font-medium text-ink">
              Pembatasan Peran Khusus (Opsional)
            </p>
            <p className="text-xs text-ink-muted">
              Jika tidak ada peran yang dicentang, menu tampil untuk semua peran
              yang diizinkan.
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
        ) : null}
      </form>
    </Modal>
  );
}
