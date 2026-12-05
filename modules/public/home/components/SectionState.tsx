'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';
import { buttonSecondaryCls } from '@/utils/form-styles';

export type SectionSkeletonVariant = 'split' | 'list' | 'cards' | 'timeline';

interface SectionLoadingSkeletonProps {
  rows?: number;
  variant?: SectionSkeletonVariant;
}

export function SectionLoadingSkeleton({
  rows = 3,
  variant = 'split',
}: SectionLoadingSkeletonProps) {
  if (variant === 'split') {
    return (
      <div
        role="status"
        aria-label="Memuat konten bagian"
        className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14"
      >
        <div className="order-2 space-y-5 lg:order-1 lg:col-span-6">
          <div className="pbc-skeleton-shimmer h-12 w-3/4 rounded-[var(--radius-sm)] sm:h-16" />
          <div className="pbc-skeleton-shimmer h-5 w-1/2 rounded-[var(--radius-sm)]" />
          <div className="space-y-2.5 pt-2">
            <div className="pbc-skeleton-shimmer h-4 w-full rounded-[var(--radius-sm)]" />
            <div className="pbc-skeleton-shimmer h-4 w-5/6 rounded-[var(--radius-sm)]" />
            <div className="pbc-skeleton-shimmer h-4 w-2/3 rounded-[var(--radius-sm)]" />
          </div>
          <div className="flex flex-wrap gap-3 border-t border-border pt-4">
            <div className="pbc-skeleton-shimmer h-10 w-40 rounded-[var(--radius-sm)]" />
            <div className="pbc-skeleton-shimmer h-10 w-36 rounded-[var(--radius-sm)]" />
          </div>
        </div>

        <div className="order-1 flex justify-center lg:order-2 lg:col-span-6 lg:justify-end">
          <div className="pbc-skeleton-shimmer h-[38dvh] w-full max-w-[320px] rounded-[var(--radius-md)] sm:h-[46dvh] lg:h-[62dvh] lg:max-w-[380px]" />
        </div>
        <span className="sr-only">Memuat konten...</span>
      </div>
    );
  }

  if (variant === 'cards') {
    return (
      <div
        role="status"
        aria-label="Memuat konten bagian"
        className="w-full space-y-8"
      >
        <div className="space-y-3">
          <div className="pbc-skeleton-shimmer h-11 w-64 rounded-[var(--radius-sm)] sm:h-14" />
          <div className="pbc-skeleton-shimmer h-4 w-80 max-w-full rounded-[var(--radius-sm)]" />
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {Array.from({ length: Math.min(rows, 4) }).map((_, idx) => (
            <div key={idx} className="space-y-3">
              <div className="pbc-skeleton-shimmer aspect-[16/10] w-full rounded-[var(--radius-md)]" />
              <div className="pbc-skeleton-shimmer h-6 w-2/3 rounded-[var(--radius-sm)]" />
              <div className="pbc-skeleton-shimmer h-4 w-full rounded-[var(--radius-sm)]" />
            </div>
          ))}
        </div>
        <span className="sr-only">Memuat konten...</span>
      </div>
    );
  }

  if (variant === 'timeline') {
    return (
      <div
        role="status"
        aria-label="Memuat konten bagian"
        className="w-full space-y-8"
      >
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="pbc-skeleton-shimmer h-11 w-64 rounded-[var(--radius-sm)] sm:h-14" />
            <div className="pbc-skeleton-shimmer h-4 w-96 max-w-full rounded-[var(--radius-sm)]" />
          </div>
          <div className="lg:col-span-5">
            <div className="pbc-skeleton-shimmer aspect-[21/9] w-full rounded-[var(--radius-md)]" />
          </div>
        </div>
        <div className="space-y-5">
          {Array.from({ length: rows }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 border-t border-border pt-4"
            >
              <div className="pbc-skeleton-shimmer h-9 w-9 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="pbc-skeleton-shimmer h-5 w-1/3 rounded-[var(--radius-sm)]" />
                <div className="pbc-skeleton-shimmer h-4 w-3/4 rounded-[var(--radius-sm)]" />
              </div>
            </div>
          ))}
        </div>
        <span className="sr-only">Memuat konten...</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Memuat konten bagian"
      className="space-y-6"
    >
      <div className="pbc-skeleton-shimmer h-9 w-56 rounded-[var(--radius-sm)]" />
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="space-y-2 border-t border-border pt-4">
            <div className="pbc-skeleton-shimmer h-5 w-2/5 rounded-[var(--radius-sm)]" />
            <div className="pbc-skeleton-shimmer h-4 w-4/5 rounded-[var(--radius-sm)]" />
          </div>
        ))}
      </div>
      <span className="sr-only">Memuat konten...</span>
    </div>
  );
}

export function SectionErrorNotice({
  message = 'Gagal memuat data dari server. Silakan coba lagi.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-[var(--radius-md)] border border-danger/30 bg-danger-soft p-5 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3 text-sm text-danger">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className={`${buttonSecondaryCls} shrink-0`}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Coba Lagi</span>
        </button>
      ) : null}
    </div>
  );
}

export function SectionEmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-6 text-sm text-ink-muted">
      {message}
    </div>
  );
}
