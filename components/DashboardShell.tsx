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
  ArrowUpRight,
  ChevronDown,
  ExternalLink,
  Loader2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useAdminSession } from '@/components/AdminSessionProvider';
import { BrandLogo } from '@/components/BrandLogo';
import { Modal } from '@/components/Modal';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  findActiveNavigationNode,
  getMenuIcon,
  isNavigationNodeActive,
  type AdminNavigationNode,
} from '@/lib/rbac';
import { useLogoutAdmin } from '@/modules/dashboard/auth/auth.hooks';
import { useAdminProfileQuery } from '@/modules/dashboard/profile/profile.hooks';
import { buttonDangerCls, buttonSecondaryCls } from '@/utils/form-styles';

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

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogoutAdmin();
  const { admin, menus, isSuperAdmin } = useAdminSession();
  const { data: studioProfile } = useAdminProfileQuery();

  const brandTitle =
    studioProfile?.brand_name && studioProfile.brand_name !== 'Brian'
      ? studioProfile.brand_name
      : studioProfile?.full_name || 'Brian Chandra';
  const brandTagline = studioProfile?.tagline_admin?.trim() || null;

  const isCollapsed = useSyncExternalStore(
    subscribeSidebar,
    readSidebarCollapsed,
    () => false,
  );

  const [drawerOpenPath, setDrawerOpenPath] = useState<string | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [expandedGroupIds, setExpandedGroupIds] = useState<Set<string>>(
    () => new Set(),
  );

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

  const activeNav = findActiveNavigationNode(menus, pathname);

  useEffect(() => {
    if (activeNav?.label) {
      document.title = `${activeNav.label} | ${brandTitle}`;
    }
  }, [activeNav?.label, brandTitle]);

  const adminDisplayName = admin.full_name || admin.name || admin.username;
  const adminRoleLabel = isSuperAdmin
    ? 'Super Admin'
    : admin.roles[0]?.name || admin.role || 'Admin';

  const toggleGroup = (groupId: string) => {
    setExpandedGroupIds((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      setLogoutModalOpen(false);
      router.replace('/pbc-login');
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const renderLeafLink = ({
    node,
    collapsed = false,
    onNavigate,
  }: {
    node: AdminNavigationNode;
    collapsed?: boolean;
    onNavigate?: () => void;
  }) => {
    const Icon = getMenuIcon(node.icon_key);
    const isActive = isNavigationNodeActive(node, pathname);
    const baseCls = `group relative flex min-h-10 items-center rounded-[var(--radius-sm)] text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
      collapsed ? 'justify-center px-0' : 'gap-2.5 px-3 py-2'
    } ${
      isActive
        ? 'bg-primary-soft font-semibold text-primary-ink'
        : 'font-medium text-ink-muted hover:bg-surface hover:text-ink'
    }`;

    const content = (
      <>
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

        {!collapsed ? (
          <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">
              {node.label}
            </span>
            {node.menu_type === 'external' ? (
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-ink-muted/80"
                aria-hidden="true"
              />
            ) : null}
          </span>
        ) : null}

        {collapsed ? (
          <span
            role="tooltip"
            className="pointer-events-none absolute top-1/2 left-full z-40 ml-3 -translate-y-1/2 whitespace-nowrap rounded-[var(--radius-sm)] border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            {node.label}
          </span>
        ) : null}
      </>
    );

    if (node.menu_type === 'external') {
      return (
        <a
          key={node.id}
          href={node.route_path || '#'}
          target={node.open_in_new_tab ? '_blank' : undefined}
          rel={node.open_in_new_tab ? 'noopener noreferrer' : undefined}
          onClick={onNavigate}
          aria-label={collapsed ? node.label : undefined}
          title={collapsed ? node.label : undefined}
          className={baseCls}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        key={node.id}
        href={node.route_path || '/dashboard'}
        onClick={onNavigate}
        aria-current={isActive ? 'page' : undefined}
        aria-label={collapsed ? node.label : undefined}
        title={collapsed ? node.label : undefined}
        className={baseCls}
      >
        {content}
      </Link>
    );
  };

  const renderNavLinks = ({
    collapsed = false,
    onNavigate,
  }: {
    collapsed?: boolean;
    onNavigate?: () => void;
  }) => (
    <nav aria-label="Navigasi dasbor" className="space-y-1">
      {menus.map((node) => {
        if (node.menu_type === 'group') {
          if (node.children.length === 0) {
            return null;
          }

          if (collapsed) {
            return (
              <div
                key={node.id}
                className="my-2 space-y-1 border-t border-border/80 pt-2"
              >
                {node.children.map((child) =>
                  renderLeafLink({ node: child, collapsed: true, onNavigate }),
                )}
              </div>
            );
          }

          const GroupIcon = getMenuIcon(node.icon_key);
          const isGroupOpen = expandedGroupIds.has(node.id);

          return (
            <div key={node.id} className="pt-3 first:pt-0">
              <button
                type="button"
                onClick={() => toggleGroup(node.id)}
                aria-expanded={isGroupOpen}
                className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] px-3 py-1.5 text-left text-[11px] font-semibold tracking-[0.06em] uppercase text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <GroupIcon
                    className="h-3.5 w-3.5 shrink-0 text-ink-muted/80"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 whitespace-normal break-words text-left leading-snug">
                    {node.label}
                  </span>
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                    isGroupOpen ? 'rotate-0' : '-rotate-90'
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isGroupOpen ? (
                <div className="mt-1 ml-2.5 space-y-1 border-l border-border/80 pl-2.5">
                  {node.children.map((child) =>
                    renderLeafLink({ node: child, collapsed: false, onNavigate }),
                  )}
                </div>
              ) : null}
            </div>
          );
        }

        return renderLeafLink({ node, collapsed, onNavigate });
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
        <div
          className={`min-h-0 space-y-5 overflow-y-auto pr-0.5 ${
            isCollapsed ? 'overflow-x-visible' : 'overflow-x-hidden'
          }`}
        >
          {isCollapsed ? (
            <div className="flex flex-col items-center gap-3 border-b border-border pb-4">
              <Link
                href="/dashboard"
                aria-label={`${brandTitle} — Ringkasan`}
                title={brandTagline ? `${brandTitle} — ${brandTagline}` : brandTitle}
                className="inline-flex rounded-[var(--radius-sm)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <BrandLogo
                  variant="compact"
                  size="sm"
                  title={brandTitle}
                  subtitle={brandTagline}
                />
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
            <div className="flex items-start justify-between gap-2 border-b border-border pb-4">
              <Link
                href="/dashboard"
                className="min-w-0 flex-1 rounded-[var(--radius-sm)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <BrandLogo
                  variant="full"
                  size="sm"
                  title={brandTitle}
                  subtitle={brandTagline}
                  wrapText
                />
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
          <div className="min-h-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto">
            <div className="flex items-start justify-between gap-2 border-b border-border pb-4">
              <Link
                href="/dashboard"
                onClick={() => setDrawerOpenPath(null)}
                className="min-w-0 flex-1 rounded-[var(--radius-sm)]"
              >
                <BrandLogo
                  variant="full"
                  size="sm"
                  title={brandTitle}
                  subtitle={brandTagline}
                  wrapText
                />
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
              <div className="flex items-center justify-between gap-2">
                <p className="text-ink-muted">Masuk sebagai</p>
                <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary-ink">
                  {adminRoleLabel}
                </span>
              </div>
              <p className="mt-1 truncate font-semibold text-ink">
                {adminDisplayName}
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
              <BrandLogo
                variant="full"
                size="sm"
                title={brandTitle}
                subtitle={brandTagline}
              />
            </Link>

            <div className="hidden min-w-0 items-center gap-3 lg:flex">
              <span className="truncate text-sm font-semibold text-ink">
                {activeNav?.label ?? 'Dasbor Studio'}
              </span>
              <span className="h-3.5 w-px bg-border" aria-hidden="true" />
              <span className="truncate text-xs text-ink-muted">
                Masuk sebagai{' '}
                <strong className="font-semibold text-ink">
                  {adminDisplayName}
                </strong>
              </span>
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-medium text-primary-ink">
                {adminRoleLabel}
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
        onClose={() => {
          if (!isLoggingOut) {
            setLogoutModalOpen(false);
          }
        }}
        closeOnBackdrop={!isLoggingOut}
        closeOnEscape={!isLoggingOut}
        title="Akhiri Sesi Admin"
        description="Anda akan keluar dari dasbor studio dan token sesi saat ini akan dicabut."
        size="sm"
        footer={
          <>
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => setLogoutModalOpen(false)}
              className={buttonSecondaryCls}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => void handleConfirmLogout()}
              className={buttonDangerCls}
            >
              {isLoggingOut ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Mengakhiri...</span>
                </>
              ) : (
                <span>Ya, Keluar Sesi</span>
              )}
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
