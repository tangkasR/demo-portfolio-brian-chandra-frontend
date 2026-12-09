'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Camera,
  FolderKanban,
  GitBranch,
  Link2,
  Menu as MenuIcon,
  RefreshCw,
  Shield,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react';
import {
  useAdminSession,
  useCurrentMenuTitle,
} from '@/components/AdminSessionProvider';
import { StatusBanner } from '@/components/StatusFeedback';
import { isApiError } from '@/lib/api-client';
import type { AdminNavigationNode } from '@/lib/rbac';
import { useDashboardOverviewQuery } from '@/modules/dashboard/overview/overview.hooks';
import { buttonSecondaryCls } from '@/utils/form-styles';

interface QuickRouteConfig {
  href: string;
  permission: string;
  defaultTitle: string;
  description: string;
  icon: typeof UserRound;
}

const QUICK_ROUTES: QuickRouteConfig[] = [
  {
    href: '/dashboard/profile',
    permission: 'profile:read',
    defaultTitle: 'Profil Fotografer',
    description:
      'Kelola biodata, kontak WhatsApp/email, tautan sosial, dan foto profil.',
    icon: UserRound,
  },
  {
    href: '/dashboard/services',
    permission: 'services:read',
    defaultTitle: 'Layanan',
    description:
      'Tambah, ubah, aktif/nonaktifkan layanan acara dan pernikahan.',
    icon: Briefcase,
  },
  {
    href: '/dashboard/advantages',
    permission: 'advantages:read',
    defaultTitle: 'Keunggulan',
    description: 'Kelola poin nilai tambah dan urutannya di halaman publik.',
    icon: Award,
  },
  {
    href: '/dashboard/gears',
    permission: 'gears:read',
    defaultTitle: 'Peralatan',
    description:
      'Kelola kategori peralatan, daftar unit kamera/lensa, dan foto perangkat.',
    icon: Camera,
  },
  {
    href: '/dashboard/workflows',
    permission: 'workflows:read',
    defaultTitle: 'Alur Kerja',
    description: 'Susun tahapan kerja studio dari konsultasi hingga serah terima.',
    icon: GitBranch,
  },
  {
    href: '/dashboard/projects',
    permission: 'projects:read',
    defaultTitle: 'Proyek & Galeri Media',
    description:
      'Kelola proyek, 1 video maks. 5 MB, dan galeri foto berwatermark.',
    icon: FolderKanban,
  },
  {
    href: '/dashboard/share-links',
    permission: 'share_links:read',
    defaultTitle: 'Tautan Klien & Log IP',
    description:
      'Buat tautan /portfolio/[token], pantau IP, dan atur masa berlaku.',
    icon: Link2,
  },
  {
    href: '/dashboard/users',
    permission: 'users:read',
    defaultTitle: 'Pengguna Admin',
    description: 'Kelola akun pengelola, status aktif, kata sandi, dan peran.',
    icon: Users,
  },
  {
    href: '/dashboard/roles',
    permission: 'roles:read',
    defaultTitle: 'Peran & Izin',
    description: 'Atur peran kolaborator beserta matriks izin per modul.',
    icon: Shield,
  },
  {
    href: '/dashboard/menus',
    permission: 'menus:read',
    defaultTitle: 'Pengaturan Menu',
    description:
      'Sesuaikan nama label, ikon, urutan, grup, dan visibilitas menu admin.',
    icon: MenuIcon,
  },
];

function collectMenuLabelByPath(
  nodes: readonly AdminNavigationNode[],
  map = new Map<string, string>(),
): Map<string, string> {
  for (const node of nodes) {
    if (node.menu_type === 'item' && node.route_path) {
      map.set(node.route_path, node.label);
    }
    if (node.children.length > 0) {
      collectMenuLabelByPath(node.children, map);
    }
  }
  return map;
}

export function DashboardOverviewClient() {
  const pageTitle = useCurrentMenuTitle('Ringkasan Studio');
  const { admin, roles, menus, isSuperAdmin, can } = useAdminSession();
  const canReadDashboard = can('dashboard:read');

  const { data, isLoading, isFetching, error, refetch } =
    useDashboardOverviewQuery(canReadDashboard);

  const isForbiddenOverview =
    !canReadDashboard || (isApiError(error) && error.status === 403);

  const errorMessage =
    error && !isForbiddenOverview
      ? isApiError(error)
        ? error.message
        : 'Gagal memuat ringkasan data studio.'
      : null;

  const menuLabelMap = useMemo(() => collectMenuLabelByPath(menus), [menus]);

  const accessibleModules = useMemo(
    () => QUICK_ROUTES.filter((mod) => can(mod.permission)),
    [can],
  );

  const statItems = useMemo(() => {
    if (!data) {
      return [];
    }

    const cards: Array<{
      label: string;
      value: string;
      note: string;
      href: string;
    }> = [];

    if (data.servicesTotal !== null || data.activeServicesTotal !== null) {
      cards.push({
        label: menuLabelMap.get('/dashboard/services') || 'Layanan',
        value: `${data.activeServicesTotal ?? 0} / ${data.servicesTotal ?? 0}`,
        note: 'Aktif / Total layanan',
        href: '/dashboard/services',
      });
    }
    if (data.advantagesTotal !== null) {
      cards.push({
        label: menuLabelMap.get('/dashboard/advantages') || 'Keunggulan',
        value: String(data.advantagesTotal),
        note: 'Poin keunggulan tercatat',
        href: '/dashboard/advantages',
      });
    }
    if (data.gearsTotal !== null) {
      cards.push({
        label: menuLabelMap.get('/dashboard/gears') || 'Peralatan',
        value: String(data.gearsTotal),
        note: 'Kategori perangkat produksi',
        href: '/dashboard/gears',
      });
    }
    if (data.workflowsTotal !== null) {
      cards.push({
        label: menuLabelMap.get('/dashboard/workflows') || 'Alur Kerja',
        value: String(data.workflowsTotal),
        note: 'Tahapan proses studio',
        href: '/dashboard/workflows',
      });
    }
    if (data.projectsTotal !== null) {
      cards.push({
        label: menuLabelMap.get('/dashboard/projects') || 'Proyek',
        value: String(data.projectsTotal),
        note: 'Total proyek portofolio',
        href: '/dashboard/projects',
      });
    }
    if (
      data.shareLinksTotal !== null ||
      data.activeShareLinksTotal !== null
    ) {
      cards.push({
        label: menuLabelMap.get('/dashboard/share-links') || 'Tautan Klien Aktif',
        value: `${data.activeShareLinksTotal ?? 0} / ${data.shareLinksTotal ?? 0}`,
        note: 'Aktif / Total tautan dibuat',
        href: '/dashboard/share-links',
      });
    }

    return cards;
  }, [data, menuLabelMap]);

  const roleNames = isSuperAdmin
    ? 'Super Admin'
    : roles.map((r) => r.name).join(', ') || 'Admin';

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {pageTitle}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-muted">
            Selamat datang,{' '}
            <strong className="font-medium text-ink">
              {admin.full_name || admin.username}
            </strong>{' '}
            ({roleNames}). Pantau metrik yang tersedia untuk peran Anda dan
            akses modul pengelolaan portofolio.
          </p>
        </div>

        {canReadDashboard ? (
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
        ) : null}
      </section>

      {isForbiddenOverview ? (
        <StatusBanner
          variant="warning"
          message="Peran akun Anda tidak menampilkan statistik ringkasan dasbor. Silakan gunakan daftar modul di bawah atau bilah samping untuk mengakses fitur yang diizinkan."
        />
      ) : null}

      {errorMessage ? <StatusBanner variant="error" message={errorMessage} /> : null}

      {canReadDashboard && !isForbiddenOverview ? (
        <>
          {isLoading ? (
            <div className="h-24 rounded-[var(--radius-md)] border border-border bg-surface animate-pulse" />
          ) : data && data.multiIpWarningCount !== null ? (
            <section aria-label="Status keamanan tautan klien">
              {data.multiIpWarningCount > 0 ? (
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
                        Peringatan Multi-IP Terdeteksi ({data.multiIpWarningCount}{' '}
                        tautan)
                      </p>
                      <p className="text-xs leading-relaxed text-ink-muted">
                        Terdapat tautan klien yang diakses oleh lebih dari satu
                        alamat IP berbeda. Periksa log IP pada modul Tautan
                        Klien.
                      </p>
                    </div>
                  </div>
                  {can('share_links:read') ? (
                    <Link
                      href="/dashboard/share-links"
                      className={`${buttonSecondaryCls} w-full shrink-0 sm:w-auto`}
                    >
                      Periksa Tautan Klien
                    </Link>
                  ) : null}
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
                        Tidak ada peringatan akses multi-IP yang terdeteksi saat
                        ini.
                      </p>
                    </div>
                  </div>
                  {can('share_links:read') ? (
                    <Link
                      href="/dashboard/share-links"
                      className={`${buttonSecondaryCls} w-full shrink-0 sm:w-auto`}
                    >
                      Buka Tautan Klien
                    </Link>
                  ) : null}
                </div>
              )}
            </section>
          ) : null}

          {isLoading ? (
            <section aria-label="Memuat statistik konten" className="space-y-4">
              <h2 className="text-base font-semibold text-ink">
                Statistik Konten
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-28 rounded-[var(--radius-md)] border border-border bg-surface animate-pulse"
                  />
                ))}
              </div>
            </section>
          ) : statItems.length > 0 ? (
            <section aria-label="Statistik konten studio" className="space-y-4">
              <h2 className="text-base font-semibold text-ink">
                Statistik Konten
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                {statItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group rounded-[var(--radius-md)] border border-border bg-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-colors hover:border-primary/45 dark:shadow-none sm:p-5"
                  >
                    <p className="text-xs font-medium text-ink-muted">
                      {item.label}
                    </p>
                    <p className="mt-2 text-2xl font-semibold tabular-nums text-ink group-hover:text-primary-ink">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">{item.note}</p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </>
      ) : null}

      <section aria-label="Daftar modul CMS" className="space-y-4">
        <h2 className="text-base font-semibold text-ink">
          Modul yang Dapat Diakses
        </h2>
        {accessibleModules.length === 0 ? (
          <div className="rounded-[var(--radius-md)] border border-border bg-surface p-6 text-sm text-ink-muted">
            Belum ada modul CMS yang diizinkan untuk peran akun Anda. Hubungi
            Super Admin bila membutuhkan akses tambahan.
          </div>
        ) : (
          <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none">
            {accessibleModules.map((mod) => {
              const Icon = mod.icon;
              const displayTitle = menuLabelMap.get(mod.href) || mod.defaultTitle;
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
                      <p className="text-sm font-semibold text-ink">
                        {displayTitle}
                      </p>
                      <p className="text-xs text-ink-muted">{mod.description}</p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 self-start rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary-ink sm:self-center">
                    Diizinkan
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
