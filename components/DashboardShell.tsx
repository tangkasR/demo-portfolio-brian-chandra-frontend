'use client';

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  Briefcase,
  Camera,
  ExternalLink,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Modal } from '@/components/Modal';
import { ThemeToggle } from '@/components/ThemeToggle';
import type { AdminUser } from '@/lib/auth';
import { useLogoutAdmin } from '@/modules/dashboard/auth/auth.hooks';
import { buttonDangerCls, buttonSecondaryCls } from '@/utils/form-styles';

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'Profil', icon: UserRound },
  { href: '/dashboard/services', label: 'Layanan', icon: Briefcase },
  { href: '/dashboard/advantages', label: 'Keunggulan', icon: Award },
  { href: '/dashboard/gears', label: 'Peralatan', icon: Camera },
  { href: '/dashboard/workflows', label: 'Alur Kerja', icon: GitBranch },
  { href: '/dashboard/projects', label: 'Proyek & Media', icon: FolderKanban },
  { href: '/dashboard/share-links', label: 'Tautan Klien', icon: Link2 },
];

const SIDEBAR_STORAGE_KEY = 'pbc_sidebar_collapsed';
const SIDEBAR_EVENT = 'pbc-sidebar-change';

function readSidebarCollapsed(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function subscribeSidebar(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === SIDEBAR_STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener(SIDEBAR_EVENT, onStoreChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(SIDEBAR_EVENT, onStoreChange);
    window.removeEventListener('storage', handleStorage);
  };
}

function persistSidebarCollapsed(next: boolean): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? 'true' : 'false');
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi oleh browser.
  }
  window.dispatchEvent(new Event(SIDEBAR_EVENT));
}

interface DashboardShellProps {
  admin: AdminUser;
  children: ReactNode;
}

export function DashboardShell({ admin, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogoutAdmin();

  const isCollapsed = useSyncExternalStore(
    subscribeSidebar,
    readSidebarCollapsed,
    () => false,
  );

  const [drawerOpenPath, setDrawerOpenPath] = useState<string | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const mobileMenuOpen = drawerOpenPath === pathname;

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setDrawerOpenPath(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const activeNav = NAV_ITEMS.find((item) =>
    item.href === '/dashboard'
      ? pathname === '/dashboard'
      : pathname.startsWith(item.href),
  );

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    router.replace('/pbc-login');
    router.refresh();
  };

  const renderNavLinks = ({
    collapsed = false,
    onNavigate,
  }: {
    collapsed?: boolean;
    onNavigate?: () => void;
  }) => (
    <nav aria-label="Navigasi dasbor" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? 'page' : undefined}
            aria-label={collapsed ? item.label : undefined}
            title={collapsed ? item.label : undefined}
            className={`group relative flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              collapsed ? 'justify-center px-0' : 'gap-2.5 px-3 py-2'
            } ${
              isActive
                ? 'bg-primary-soft font-semibold text-primary-ink'
                : 'font-medium text-ink-muted hover:bg-surface hover:text-ink'
            }`}
          >
            {isActive ? (
              <span
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-primary"
              />
            ) : null}

            <Icon
              className={`h-4 w-4 shrink-0 ${
                isActive
                  ? 'text-primary-ink'
                  : 'text-ink-muted group-hover:text-ink'
              }`}
              aria-hidden="true"
            />

            {!collapsed ? <span className="truncate">{item.label}</span> : null}

            {collapsed ? (
              <span
                role="tooltip"
                className="pointer-events-none absolute top-1/2 left-full z-40 ml-3 -translate-y-1/2 whitespace-nowrap rounded-[var(--radius-sm)] border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {item.label}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-dvh overflow-x-clip bg-canvas text-ink">
      <aside
        aria-label="Bilah samping dasbor"
        className={`sticky top-0 hidden h-dvh shrink-0 flex-col justify-between border-r border-border bg-surface-subtle transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] lg:flex ${
          isCollapsed ? 'w-[76px] px-3 py-5' : 'w-64 px-4 py-5'
        }`}
      >
        <div className="min-h-0 space-y-5 overflow-y-auto overflow-x-visible pr-0.5">
          {isCollapsed ? (
            <div className="flex flex-col items-center gap-3 border-b border-border pb-4">
              <Link
                href="/dashboard"
                aria-label="Brian Chandra Photography — Ringkasan"
                title="Brian Chandra Photography"
                className="inline-flex rounded-[var(--radius-sm)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <BrandLogo variant="compact" size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => persistSidebarCollapsed(false)}
                aria-label="Perluas bilah samping"
                title="Perluas bilah samping"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
              <Link
                href="/dashboard"
                className="min-w-0 rounded-[var(--radius-sm)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <BrandLogo variant="full" size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => persistSidebarCollapsed(true)}
                aria-label="Ciutkan bilah samping"
                title="Ciutkan bilah samping"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {renderNavLinks({ collapsed: isCollapsed })}
        </div>

        <div className="border-t border-border pt-4">
          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            aria-label={isCollapsed ? 'Keluar Sesi' : undefined}
            title={isCollapsed ? 'Keluar Sesi' : undefined}
            className={`group relative flex min-h-10 w-full items-center rounded-[var(--radius-sm)] text-sm font-medium text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger ${
              isCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3 py-2'
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!isCollapsed ? <span>Keluar Sesi</span> : null}

            {isCollapsed ? (
              <span
                role="tooltip"
                className="pointer-events-none absolute top-1/2 left-full z-40 ml-3 -translate-y-1/2 whitespace-nowrap rounded-[var(--radius-sm)] border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                Keluar Sesi
              </span>
            ) : null}
          </button>
        </div>
      </aside>

      {/* Slide-over drawer navigasi mobile */}
      <div
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
        className={`fixed inset-0 z-40 flex lg:hidden ${
          mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div
          aria-hidden="true"
          onClick={() => setDrawerOpenPath(null)}
          className={`fixed inset-0 bg-[#0b111e]/60 backdrop-blur-[2px] transition-opacity duration-200 ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <aside
          aria-label="Menu navigasi mobile"
          className={`relative z-10 flex h-dvh w-72 max-w-[85vw] flex-col justify-between border-r border-border bg-surface-subtle px-4 py-5 shadow-xl transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
              <Link
                href="/dashboard"
                onClick={() => setDrawerOpenPath(null)}
                className="min-w-0 rounded-[var(--radius-sm)]"
              >
                <BrandLogo variant="full" size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpenPath(null)}
                aria-label="Tutup menu navigasi"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink-muted transition-colors hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-[var(--radius-sm)] border border-border bg-surface px-3.5 py-2.5 text-xs">
              <p className="text-ink-muted">Masuk sebagai</p>
              <p className="mt-0.5 truncate font-semibold text-ink">
                {admin.name || admin.username}
              </p>
            </div>

            {renderNavLinks({
              collapsed: false,
              onNavigate: () => setDrawerOpenPath(null),
            })}
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <Link
              href="/"
              onClick={() => setDrawerOpenPath(null)}
              className="flex min-h-10 w-full items-center justify-between rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-subtle"
            >
              <span>Lihat Halaman Publik</span>
              <ExternalLink className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => {
                setDrawerOpenPath(null);
                setLogoutModalOpen(true);
              }}
              className="flex min-h-10 w-full items-center gap-2.5 rounded-[var(--radius-sm)] border border-danger/30 bg-danger-soft px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/15"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Keluar Sesi</span>
            </button>
          </div>
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpenPath(pathname)}
              aria-label="Buka menu navigasi"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink transition-colors hover:bg-surface-subtle lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <Link href="/dashboard" className="min-w-0 lg:hidden">
              <BrandLogo variant="full" size="sm" />
            </Link>

            <div className="hidden min-w-0 items-center gap-3 lg:flex">
              <span className="truncate text-sm font-semibold text-ink">
                {activeNav?.label ?? 'Dasbor Studio'}
              </span>
              <span className="h-3.5 w-px bg-border" aria-hidden="true" />
              <span className="truncate text-xs text-ink-muted">
                Masuk sebagai{' '}
                <strong className="font-semibold text-ink">
                  {admin.name || admin.username}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href="/"
              className="hidden min-h-10 items-center gap-1.5 rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle sm:inline-flex"
            >
              <span>Lihat Halaman Publik</span>
              <ExternalLink className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            </Link>
            <ThemeToggle variant="icon" className="lg:hidden" />
            <ThemeToggle variant="pill" className="hidden lg:inline-flex" />
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>

      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Akhiri Sesi Admin"
        description="Anda akan keluar dari dasbor studio dan perlu masuk kembali untuk mengelola konten."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setLogoutModalOpen(false)}
              className={buttonSecondaryCls}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmLogout}
              className={buttonDangerCls}
            >
              Ya, Keluar Sesi
            </button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Pastikan seluruh perubahan konten telah disimpan sebelum mengakhiri sesi
          saat ini.
        </p>
      </Modal>
    </div>
  );
}
