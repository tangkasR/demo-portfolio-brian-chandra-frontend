'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  RefreshCw,
  ShieldBan,
  ShieldCheck,
} from 'lucide-react';
import { Modal } from '@/components/Modal';
import {
  DashboardListSkeleton,
  StatusBanner,
} from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import {
  useAdminShareLinkDetailQuery,
  useUpdateShareLinkIpMutation,
} from '@/modules/dashboard/share-links/share-links.hooks';
import {
  datetimeLocalInputToIso,
  formatIndonesianDateTime,
  isoToDatetimeLocalInput,
  type ShareIpStatus,
  type ShareLinkIpRecord,
} from '@/modules/dashboard/share-links/share-links.schema';
import { buttonSecondaryCls, inputCls } from '@/utils/form-styles';

function IpRecordRow({
  linkId,
  record,
  canManageIps,
  onFeedback,
}: {
  linkId: string;
  record: ShareLinkIpRecord;
  canManageIps: boolean;
  onFeedback: (feedback: {
    variant: 'success' | 'error';
    message: string;
  }) => void;
}) {
  const updateIpMutation = useUpdateShareLinkIpMutation();
  const [expiresLocal, setExpiresLocal] = useState(
    isoToDatetimeLocalInput(record.expires_at),
  );

  const isBlocked = record.status === 'blocked';

  const applyIpUpdate = (nextStatus: ShareIpStatus, nextExpiresIso: string | null) => {
    updateIpMutation.mutate(
      {
        linkId,
        ipId: record.id,
        status: nextStatus,
        expiresAt: nextExpiresIso,
      },
      {
        onSuccess: () => {
          onFeedback({
            variant: 'success',
            message: `Pengaturan IP ${record.ip_address} berhasil diperbarui.`,
          });
        },
        onError: (err) => {
          onFeedback({
            variant: 'error',
            message: isApiError(err)
              ? err.message
              : `Gagal memperbarui status IP ${record.ip_address}.`,
          });
        },
      },
    );
  };

  return (
    <div className="space-y-3 rounded-[var(--radius-sm)] border border-border bg-surface p-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <code className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-xs font-semibold text-ink">
              {record.ip_address}
            </code>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                isBlocked
                  ? 'bg-danger-soft text-danger'
                  : 'bg-success-soft text-success'
              }`}
            >
              {isBlocked ? 'Diblokir' : 'Diizinkan'}
            </span>
            <span className="text-xs tabular-nums text-ink-muted">
              {record.access_count} kali akses
            </span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
            {record.first_seen_at ? (
              <span>
                Pertama terlihat: {formatIndonesianDateTime(record.first_seen_at)}
              </span>
            ) : null}
            <span>
              Akses terakhir: {formatIndonesianDateTime(record.last_seen_at)}
            </span>
          </div>

          {record.user_agent ? (
            <p className="break-all text-[11px] text-ink-muted/90">
              Perangkat: {record.user_agent}
            </p>
          ) : null}
        </div>

        {canManageIps ? (
          <button
            type="button"
            disabled={updateIpMutation.isPending}
            onClick={() =>
              applyIpUpdate(
                isBlocked ? 'allowed' : 'blocked',
                record.expires_at ?? null,
              )
            }
            className={
              isBlocked
                ? 'inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-success/35 bg-success-soft px-3.5 py-2 text-xs font-medium text-success transition-colors hover:bg-success/15 disabled:opacity-50 sm:w-auto'
                : 'inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-danger/35 bg-danger-soft px-3.5 py-2 text-xs font-medium text-danger transition-colors hover:bg-danger/15 disabled:opacity-50 sm:w-auto'
            }
          >
            {isBlocked ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Izinkan IP</span>
              </>
            ) : (
              <>
                <ShieldBan className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Blokir IP</span>
              </>
            )}
          </button>
        ) : null}
      </div>

      {canManageIps ? (
        <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor={`ip-exp-${record.id}`}
              className="mb-1 block text-[11px] font-medium text-ink-muted"
            >
              Kedaluwarsa Khusus IP Ini
            </label>
            <input
              id={`ip-exp-${record.id}`}
              type="datetime-local"
              value={expiresLocal}
              onChange={(e) => setExpiresLocal(e.target.value)}
              disabled={updateIpMutation.isPending}
              className={`${inputCls} min-h-10 py-2 text-xs`}
            />
          </div>

          <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
            <button
              type="button"
              disabled={updateIpMutation.isPending}
              onClick={() =>
                applyIpUpdate(record.status, datetimeLocalInputToIso(expiresLocal))
              }
              className="inline-flex min-h-10 flex-1 items-center justify-center rounded-[var(--radius-sm)] bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50 sm:flex-none"
            >
              {updateIpMutation.isPending ? 'Menyimpan...' : 'Simpan Batas'}
            </button>

            {record.expires_at || expiresLocal ? (
              <button
                type="button"
                disabled={updateIpMutation.isPending}
                onClick={() => {
                  setExpiresLocal('');
                  applyIpUpdate(record.status, null);
                }}
                className="inline-flex min-h-10 flex-1 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface-subtle px-3.5 py-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink disabled:opacity-50 sm:flex-none"
              >
                Hapus Batas
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

interface ShareLinkDetailModalProps {
  linkId: string | null;
  canManageIps?: boolean;
  onClose: () => void;
}

export function ShareLinkDetailModal({
  linkId,
  canManageIps = true,
  onClose,
}: ShareLinkDetailModalProps) {
  const { data: detail, isLoading, isFetching, isError, error, refetch } =
    useAdminShareLinkDetailQuery(linkId);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const shareUrl = detail
    ? typeof window !== 'undefined'
      ? `${window.location.origin}/portfolio/${detail.token}`
      : `/portfolio/${detail.token}`
    : '';

  const handleCopyUrl = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback({
        variant: 'error',
        message: 'Gagal menyalin tautan ke papan klip browser.',
      });
    }
  };

  return (
    <Modal
      isOpen={Boolean(linkId)}
      onClose={onClose}
      title={
        detail
          ? `Pemantauan IP — ${detail.client_name}`
          : 'Detail & Pemantauan IP Tautan'
      }
      description="Pantau alamat IP pengunjung, ubah status izinkan/blokir, atur kedaluwarsa per-IP, serta tinjau riwayat akses."
      size="lg"
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className={`${buttonSecondaryCls} w-full sm:w-auto`}
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Segarkan Log</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`${buttonSecondaryCls} w-full sm:w-auto`}
          >
            Tutup
          </button>
        </div>
      }
    >
      {isLoading ? (
        <DashboardListSkeleton rows={3} />
      ) : isError || !detail ? (
        <StatusBanner
          variant="error"
          message={
            isApiError(error)
              ? error.message
              : 'Gagal memuat detail pemantauan IP tautan.'
          }
        />
      ) : (
        <div className="space-y-6">
          {feedback ? (
            <StatusBanner
              variant={feedback.variant}
              message={feedback.message}
              onDismiss={() => setFeedback(null)}
            />
          ) : null}

          {detail.has_multi_ip_warning ? (
            <div
              role="status"
              className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-warning/40 bg-warning-soft p-4 text-xs leading-relaxed text-ink"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Peringatan Multi-IP Terdeteksi ({detail.unique_ip_count} IP unik)
                </p>
                <p className="mt-0.5 text-ink-muted">
                  Tautan ini telah dibuka dari lebih dari satu alamat IP. Anda
                  dapat memblokir IP tertentu atau mengatur kedaluwarsa per-IP di
                  bawah ini.
                </p>
              </div>
            </div>
          ) : null}

          <div className="space-y-2 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/50 p-4">
            <p className="text-xs font-medium text-ink-muted">
              Tautan Portofolio Klien
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <code className="min-w-0 w-full break-all rounded border border-border bg-surface px-3 py-2.5 font-mono text-xs text-ink sm:flex-1 sm:truncate">
                {shareUrl}
              </code>
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className={`${buttonSecondaryCls} w-full shrink-0 sm:w-auto`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-success" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Salin Tautan</span>
                  </>
                )}
              </button>
            </div>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-ink-muted">
              <span>
                Kebijakan:{' '}
                <strong className="text-ink">
                  {detail.ip_policy === 'strict' ? 'Strict' : 'Monitor'}
                </strong>
              </span>
              <span>
                Kedaluwarsa utama:{' '}
                <strong className="text-ink">
                  {formatIndonesianDateTime(detail.expires_at)}
                </strong>
              </span>
            </div>
          </div>

          <section aria-label="Daftar IP pengunjung" className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">
              Daftar IP Pengunjung ({detail.ips.length})
            </h3>

            {detail.ips.length === 0 ? (
              <p className="rounded-[var(--radius-sm)] border border-border bg-surface p-4 text-xs text-ink-muted">
                Belum ada pengunjung yang membuka tautan ini.
              </p>
            ) : (
              <div className="space-y-3">
                {detail.ips.map((record) => (
                  <IpRecordRow
                    key={`${record.id}-${record.status}-${record.expires_at ?? 'none'}`}
                    linkId={detail.id}
                    record={record}
                    canManageIps={canManageIps}
                    onFeedback={setFeedback}
                  />
                ))}
              </div>
            )}
          </section>

          <section aria-label="Riwayat log akses" className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">
              Riwayat Log Akses ({detail.access_logs.length})
            </h3>

            {detail.access_logs.length === 0 ? (
              <p className="rounded-[var(--radius-sm)] border border-border bg-surface p-4 text-xs text-ink-muted">
                Belum ada catatan riwayat akses.
              </p>
            ) : (
              <div className="max-h-60 divide-y divide-border overflow-y-auto rounded-[var(--radius-sm)] border border-border bg-surface">
                {detail.access_logs.map((log) => (
                  <div key={log.id} className="space-y-1.5 px-4 py-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="font-mono font-semibold text-ink">
                          {log.ip_address}
                        </code>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            log.was_blocked
                              ? 'bg-danger-soft text-danger'
                              : 'bg-success-soft text-success'
                          }`}
                        >
                          {log.was_blocked ? 'Diblokir' : 'Diizinkan'}
                        </span>
                        {log.endpoint_accessed ? (
                          <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
                            {log.endpoint_accessed}
                          </code>
                        ) : null}
                      </div>
                      <span className="text-ink-muted">
                        {formatIndonesianDateTime(log.accessed_at)}
                      </span>
                    </div>
                    {log.block_reason ? (
                      <p className="text-danger">Alasan: {log.block_reason}</p>
                    ) : null}
                    {log.user_agent ? (
                      <p className="break-words text-[11px] text-ink-muted/85">
                        {log.user_agent}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}
