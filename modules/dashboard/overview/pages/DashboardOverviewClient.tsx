'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Camera,
  FolderKanban,
  GitBranch,
  Link2,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { StatusBanner } from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import { useDashboardOverviewQuery } from '@/modules/dashboard/overview/overview.hooks';
import { buttonSecondaryCls } from '@/utils/form-styles';

const QUICK_ROUTES = [
  {
    href: '/dashboard/profile',
    title: 'Profil Fotografer',
    description: 'Kelola biodata, kontak WhatsApp/email, tautan sosial, dan foto profil.',
    icon: UserRound,
    status: 'Aktif',
  },
  {
    href: '/dashboard/services',
    title: 'Layanan',
    description: 'Tambah, ubah, aktif/nonaktifkan layanan acara dan pernikahan.',
    icon: Briefcase,
    status: 'Aktif',
  },
  {
    href: '/dashboard/advantages',
    title: 'Keunggulan',
    description: 'Kelola poin nilai tambah dan urutannya di halaman publik.',
    icon: Award,
    status: 'Aktif',
  },
  {
    href: '/dashboard/gears',
    title: 'Peralatan',
    description: 'Kelola kategori peralatan, daftar unit kamera/lensa, dan foto perangkat.',
    icon: Camera,
    status: 'Aktif',
  },
  {
    href: '/dashboard/workflows',
    title: 'Alur Kerja',
    description: 'Susun tahapan kerja studio dari konsultasi hingga serah terima.',
    icon: GitBranch,
    status: 'Aktif',
  },
  {
    href: '/dashboard/projects',
    title: 'Proyek & Galeri Media',
    description: 'Kelola proyek, 1 video maks. 5 MB, dan galeri foto berwatermark.',
    icon: FolderKanban,
    status: 'Aktif',
  },
  {
    href: '/dashboard/share-links',
    title: 'Tautan Klien & Log IP',
    description: 'Buat tautan /portfolio/[token], pantau IP, dan atur masa berlaku.',
    icon: Link2,
    status: 'Aktif',
  },
] as const;

export function DashboardOverviewClient() {
  const { data, isLoading, isFetching, error, refetch } =
    useDashboardOverviewQuery();

  const errorMessage = error
    ? isApiError(error)
      ? error.message
      : 'Gagal memuat ringkasan data studio.'
    : null;

  const statItems = [
    {
      label: 'Layanan',
      value: data ? `${data.activeServicesTotal} / ${data.servicesTotal}` : '—',
      note: 'Aktif / Total layanan',
      href: '/dashboard/services',
    },
    {
      label: 'Keunggulan',
      value: data ? String(data.advantagesTotal) : '—',
      note: 'Poin keunggulan tercatat',
      href: '/dashboard/advantages',
    },
    {
      label: 'Peralatan',
      value: data ? String(data.gearsTotal) : '—',
      note: 'Kategori perangkat produksi',
      href: '/dashboard/gears',
    },
    {
      label: 'Alur Kerja',
      value: data ? String(data.workflowsTotal) : '—',
      note: 'Tahapan proses studio',
      href: '/dashboard/workflows',
    },
    {
      label: 'Proyek',
      value: data ? String(data.projectsTotal) : '—',
      note: 'Total proyek portofolio',
      href: '/dashboard/projects',
    },
    {
      label: 'Tautan Klien Aktif',
      value: data
        ? `${data.activeShareLinksTotal} / ${data.shareLinksTotal}`
        : '—',
      note: 'Aktif / Total tautan dibuat',
      href: '/dashboard/share-links',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Ringkasan Studio
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-muted">
            Pantau jumlah konten aktif, status tautan klien pribadi, dan akses
            cepat seluruh modul pengelolaan portofolio Brian Chandra.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className={`${buttonSecondaryCls} w-full shrink-0 sm:w-auto`}
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Muat Ulang Ringkasan</span>
        </button>
      </section>

      {errorMessage ? <StatusBanner variant="error" message={errorMessage} /> : null}

      <section aria-label="Status keamanan tautan klien">
        {isLoading ? (
          <div className="h-24 rounded-[var(--radius-md)] border border-border bg-surface animate-pulse" />
        ) : data && data.multiIpWarningCount > 0 ? (
          <div
            role="status"
            className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-warning/40 bg-warning-soft p-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-warning"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-ink">
                  Peringatan Multi-IP Terdeteksi ({data.multiIpWarningCount} tautan)
                </p>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Terdapat tautan klien yang diakses oleh lebih dari satu alamat
                  IP berbeda. Periksa log IP pada modul Tautan Klien.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/share-links"
              className={`${buttonSecondaryCls} w-full shrink-0 sm:w-auto`}
            >
              Periksa Tautan Klien
            </Link>
          </div>
        ) : (
          <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-success"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-ink">
                  Status Tautan Klien Normal
                </p>
                <p className="text-xs text-ink-muted">
                  Tidak ada peringatan akses multi-IP yang terdeteksi saat ini.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/share-links"
              className={`${buttonSecondaryCls} w-full shrink-0 sm:w-auto`}
            >
              Buka Tautan Klien
            </Link>
          </div>
        )}
      </section>

      <section aria-label="Statistik konten studio" className="space-y-4">
        <h2 className="text-base font-semibold text-ink">Statistik Konten</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {statItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group rounded-[var(--radius-md)] border border-border bg-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-colors hover:border-primary/45 dark:shadow-none sm:p-5"
            >
              <p className="text-xs font-medium text-ink-muted">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-ink group-hover:text-primary-ink">
                {isLoading ? '...' : item.value}
              </p>
              <p className="mt-1 text-xs text-ink-muted">{item.note}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="Daftar modul CMS" className="space-y-4">
        <h2 className="text-base font-semibold text-ink">Modul Pengelolaan</h2>
        <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none">
          {QUICK_ROUTES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="flex min-h-[60px] flex-col justify-between gap-3 px-4 py-4 transition-colors hover:bg-surface-subtle/60 sm:flex-row sm:items-center sm:px-5"
              >
                <div className="flex items-start gap-3">
                  <Icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-ink">{mod.title}</p>
                    <p className="text-xs text-ink-muted">{mod.description}</p>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 self-start rounded-full px-2.5 py-0.5 text-xs font-medium sm:self-center ${
                    mod.status === 'Aktif'
                      ? 'bg-primary-soft text-primary-ink'
                      : 'border border-border bg-surface-subtle text-ink-muted'
                  }`}
                >
                  {mod.status}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
