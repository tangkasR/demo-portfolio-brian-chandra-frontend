'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Loader2, ShieldAlert, X } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { buttonDangerCls, buttonSecondaryCls } from '@/utils/form-styles';

export interface StatusBannerProps {
  variant: 'success' | 'error' | 'warning';
  message: string;
  onDismiss?: () => void;
}

export function StatusBanner({
  variant,
  message,
  onDismiss,
}: StatusBannerProps) {
  const styleCls =
    variant === 'success'
      ? 'border-success/30 bg-success-soft text-success'
      : variant === 'warning'
        ? 'border-warning/30 bg-warning-soft text-warning'
        : 'border-danger/30 bg-danger-soft text-danger';

  const Icon = variant === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-[var(--radius-sm)] border px-4 py-3 text-sm ${styleCls}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>

      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup pemberitahuan"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded transition-opacity hover:opacity-75"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  itemName: string;
  description?: string;
  isDeleting?: boolean;
}

export function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  itemName,
  description,
  isDeleting = false,
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isDeleting) {
          onClose();
        }
      }}
      title={title}
      description={
        description ||
        'Tindakan ini akan menghapus data secara permanen dan tidak dapat dibatalkan.'
      }
      size="sm"
      closeOnBackdrop={!isDeleting}
      closeOnEscape={!isDeleting}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className={buttonSecondaryCls}
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className={buttonDangerCls}
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menghapus...</span>
              </>
            ) : (
              <span>Ya, Hapus Data</span>
            )}
          </button>
        </>
      }
    >
      <p className="text-sm text-ink-muted">
        Anda yakin ingin menghapus{' '}
        <strong className="font-semibold text-ink">{itemName}</strong>?
      </p>
    </Modal>
  );
}

export function DashboardListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="Memuat data"
      className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface animate-pulse"
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="space-y-2">
            <div className="h-4 w-48 rounded bg-surface-subtle" />
            <div className="h-3.5 w-72 rounded bg-surface-subtle" />
          </div>
          <div className="h-8 w-24 rounded bg-surface-subtle" />
        </div>
      ))}
      <span className="sr-only">Memuat data...</span>
    </div>
  );
}

export function DashboardEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-8 text-center">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
        {description}
      </p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function AccessDeniedView({
  title = 'Akses Dibatasi (403)',
  description = 'Akun Anda saat ini tidak memiliki izin untuk membuka halaman atau data ini. Hubungi Super Admin jika Anda memerlukan akses.',
  requiredPermission,
}: {
  title?: string;
  description?: string;
  requiredPermission?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl py-6">
      <div
        role="alert"
        className="rounded-[var(--radius-md)] border border-warning/35 bg-surface p-8 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-warning/35 bg-warning-soft text-warning">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-ink">{title}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          {description}
        </p>
        {requiredPermission ? (
          <p className="mt-3 text-xs text-ink-muted">
            Izin yang diperlukan:{' '}
            <code className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink">
              {requiredPermission}
            </code>
          </p>
        ) : null}
        <div className="mt-6 flex justify-center">
          <Link href="/dashboard" className={buttonSecondaryCls}>
            Kembali ke Ringkasan
          </Link>
        </div>
      </div>
    </div>
  );
}
