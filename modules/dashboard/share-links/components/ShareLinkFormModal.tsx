'use client';

import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { StatusBanner } from '@/components/StatusFeedback';
import { useAdminProjectsQuery } from '@/modules/dashboard/projects/projects.hooks';
import {
  getDefaultExpiryDatetimeLocal,
  isoToDatetimeLocalInput,
  shareLinkFormSchema,
  type AdminShareLink,
  type IpPolicy,
  type ShareLinkFormValues,
} from '@/modules/dashboard/share-links/share-links.schema';
import {
  buttonPrimaryCls,
  buttonSecondaryCls,
  errorCls,
  helperTextCls,
  inputCls,
  labelCls,
  selectCls,
  textareaCls,
} from '@/utils/form-styles';

interface ShareLinkFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: AdminShareLink | null;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitValues: (values: ShareLinkFormValues) => void;
}

function ShareLinkFormBody({
  editingItem,
  isSubmitting,
  serverError,
  onClose,
  onSubmitValues,
}: Omit<ShareLinkFormModalProps, 'isOpen'>) {
  const { data: projects = [], isLoading: loadingProjects } =
    useAdminProjectsQuery();

  const [clientName, setClientName] = useState(editingItem?.client_name ?? '');
  const [notes, setNotes] = useState(editingItem?.notes ?? '');
  const [expiresAt, setExpiresAt] = useState(() =>
    editingItem
      ? isoToDatetimeLocalInput(editingItem.expires_at)
      : getDefaultExpiryDatetimeLocal(14),
  );
  const [ipPolicy, setIpPolicy] = useState<IpPolicy>(
    editingItem?.ip_policy ?? 'monitor',
  );
  const [isActive, setIsActive] = useState(editingItem?.is_active ?? true);
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>(
    editingItem?.allowed_project_ids ?? [],
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof ShareLinkFormValues, string>>
  >({});

  const toggleProject = (projectId: string) => {
    setSelectedProjectIds((prev) =>
      prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId],
    );
    if (errors.allowed_project_ids) {
      setErrors((p) => ({ ...p, allowed_project_ids: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = shareLinkFormSchema.safeParse({
      client_name: clientName,
      notes,
      expires_at: expiresAt,
      ip_policy: ipPolicy,
      is_active: isActive,
      allowed_project_ids: selectedProjectIds,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof ShareLinkFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ShareLinkFormValues | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    if (!editingItem) {
      const parsedDate = new Date(parsed.data.expires_at);
      if (parsedDate.getTime() <= Date.now()) {
        setErrors({
          expires_at:
            'Tanggal kedaluwarsa tautan baru harus di masa mendatang.',
        });
        return;
      }
    }

    setErrors({});
    onSubmitValues(parsed.data);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError ? <StatusBanner variant="error" message={serverError} /> : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="share-client-name" className={labelCls}>
            Nama Klien / Label Tautan *
          </label>
          <input
            id="share-client-name"
            type="text"
            value={clientName}
            onChange={(e) => {
              setClientName(e.target.value);
              if (errors.client_name) {
                setErrors((p) => ({ ...p, client_name: undefined }));
              }
            }}
            disabled={isSubmitting}
            placeholder="Contoh: Rina & Dimas"
            className={inputCls}
          />
          {errors.client_name ? (
            <p className={errorCls}>{errors.client_name}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="share-ip-policy" className={labelCls}>
            Kebijakan Keamanan IP
          </label>
          <select
            id="share-ip-policy"
            value={ipPolicy}
            onChange={(e) => setIpPolicy(e.target.value as IpPolicy)}
            disabled={isSubmitting}
            className={selectCls}
          >
            <option value="monitor">
              Monitor (catat &amp; beri peringatan multi-IP)
            </option>
            <option value="strict">
              Ketat / Strict (batasi multi-IP otomatis)
            </option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="share-expires-at" className={labelCls}>
          Masa Berlaku Utama (Wajib) *
        </label>
        <input
          id="share-expires-at"
          type="datetime-local"
          value={expiresAt}
          onChange={(e) => {
            setExpiresAt(e.target.value);
            if (errors.expires_at) {
              setErrors((p) => ({ ...p, expires_at: undefined }));
            }
          }}
          disabled={isSubmitting}
          className={inputCls}
        />
        <p className={helperTextCls}>
          Tentukan tanggal dan jam berakhirnya akses tautan klien.
        </p>
        {errors.expires_at ? (
          <p className={errorCls}>{errors.expires_at}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="share-notes" className={labelCls}>
          Catatan Internal
        </label>
        <textarea
          id="share-notes"
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            if (errors.notes) {
              setErrors((p) => ({ ...p, notes: undefined }));
            }
          }}
          disabled={isSubmitting}
          placeholder="Catatan khusus pengiriman tautan atau kebutuhan klien..."
          className={textareaCls}
        />
        {errors.notes ? <p className={errorCls}>{errors.notes}</p> : null}
      </div>

      <div className="space-y-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-ink">
            Proyek yang Diizinkan (
            {selectedProjectIds.length === 0
              ? 'Semua proyek publik'
              : `${selectedProjectIds.length} terpilih`}
            )
          </span>
          <div className="flex items-center gap-3 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setSelectedProjectIds(projects.map((p) => p.id));
                setErrors((p) => ({ ...p, allowed_project_ids: undefined }));
              }}
              disabled={isSubmitting || projects.length === 0}
              className="text-primary-ink hover:underline disabled:opacity-50"
            >
              Pilih Semua
            </button>
            <button
              type="button"
              onClick={() => setSelectedProjectIds([])}
              disabled={isSubmitting || selectedProjectIds.length === 0}
              className="text-ink-muted hover:text-ink disabled:opacity-50"
            >
              Semua Proyek Publik
            </button>
          </div>
        </div>

        <p className={helperTextCls}>
          Kosongkan pilihan untuk mengizinkan semua proyek yang berstatus Publik,
          atau centang proyek tertentu saja.
        </p>

        {loadingProjects ? (
          <p className="text-xs text-ink-muted">Memuat daftar proyek...</p>
        ) : projects.length === 0 ? (
          <p className="text-xs text-ink-muted">
            Belum ada proyek yang tersedia. Buat proyek terlebih dahulu pada
            menu Proyek &amp; Media.
          </p>
        ) : (
          <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {projects.map((project) => {
              const checked = selectedProjectIds.includes(project.id);
              return (
                <label
                  key={project.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-sm)] border px-3 py-2 text-xs transition-colors ${
                    checked
                      ? 'border-primary/45 bg-primary-soft/60 text-ink'
                      : 'border-border bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleProject(project.id)}
                    disabled={isSubmitting}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-primary"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">
                      {project.title}
                    </span>
                    <span className="block text-[11px] text-ink-muted">
                      {project.is_published ? 'Publik' : 'Draf'}
                      {project.video_url ? ' • Video' : ''}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        )}

        {errors.allowed_project_ids ? (
          <p className={errorCls}>{errors.allowed_project_ids}</p>
        ) : null}
      </div>

      {editingItem ? (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            disabled={isSubmitting}
            className="h-4 w-4 accent-primary"
          />
          <span>Status tautan aktif (matikan untuk mencabut akses sementara)</span>
        </label>
      ) : null}

      <div className="flex justify-end gap-3 border-t border-border pt-4">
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
          disabled={isSubmitting}
          className={buttonPrimaryCls}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Menyimpan...</span>
            </>
          ) : editingItem ? (
            <span>Simpan Perubahan</span>
          ) : (
            <span>Buat Tautan Klien</span>
          )}
        </button>
      </div>
    </form>
  );
}

export function ShareLinkFormModal({
  isOpen,
  onClose,
  editingItem,
  isSubmitting,
  serverError,
  onSubmitValues,
}: ShareLinkFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      title={editingItem ? 'Ubah Pengaturan Tautan Klien' : 'Buat Tautan Klien Baru'}
      description="Tentukan proyek yang diizinkan, kebijakan IP, dan batas waktu akses tautan /portfolio/[token]."
      size="lg"
      closeOnBackdrop={!isSubmitting}
      closeOnEscape={!isSubmitting}
    >
      <ShareLinkFormBody
        key={editingItem?.id ?? 'new-share-link'}
        editingItem={editingItem}
        isSubmitting={isSubmitting}
        serverError={serverError}
        onClose={onClose}
        onSubmitValues={onSubmitValues}
      />
    </Modal>
  );
}
