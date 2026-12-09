'use client';

import Link from 'next/link';
import {
  AlertCircle,
  Clock,
  Link2Off,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import type { PublicProfile } from '@/modules/public/home/home.schema';
import { buildWhatsAppHref } from '@/modules/public/home/home.utils';
import type { ShareAccessStatus } from '@/modules/public/share/share.schema';
import { buttonPrimaryCls, buttonSecondaryCls } from '@/utils/form-styles';

export function ShareLoadingScreen() {
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-canvas px-6 py-5 text-ink sm:px-12 lg:px-16">
      <header className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <div className="pbc-skeleton-shimmer h-8 w-8 rounded-[var(--radius-sm)]" />
          <div className="pbc-skeleton-shimmer h-5 w-36 rounded-[var(--radius-sm)]" />
        </div>
        <div className="pbc-skeleton-shimmer h-9 w-28 rounded-full" />
      </header>

      <section
        role="status"
        aria-live="polite"
        aria-label="Memverifikasi tautan portofolio"
        className="mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 py-8 lg:grid-cols-12 lg:gap-14"
      >
        <div className="order-2 space-y-5 lg:order-1 lg:col-span-6">
          <div className="pbc-skeleton-shimmer h-12 w-3/4 rounded-[var(--radius-sm)] sm:h-16" />
          <div className="pbc-skeleton-shimmer h-5 w-1/2 rounded-[var(--radius-sm)]" />
          <div className="space-y-2.5 pt-2">
            <div className="pbc-skeleton-shimmer h-4 w-full rounded-[var(--radius-sm)]" />
            <div className="pbc-skeleton-shimmer h-4 w-5/6 rounded-[var(--radius-sm)]" />
          </div>
        </div>
        <div className="order-1 flex justify-center lg:order-2 lg:col-span-6 lg:justify-end">
          <div className="pbc-skeleton-shimmer h-[42dvh] w-full max-w-[320px] rounded-[var(--radius-md)] lg:h-[60dvh] lg:max-w-[380px]" />
        </div>
        <span className="sr-only">Memverifikasi tautan portofolio...</span>
      </section>

      <footer className="border-t border-border pt-4">
        <div className="pbc-skeleton-shimmer h-4 w-48 rounded-[var(--radius-sm)]" />
      </footer>
    </main>
  );
}

interface ShareStatusScreenProps {
  status: ShareAccessStatus;
  profile?: PublicProfile;
  onRetry?: () => void;
}

export function ShareStatusScreen({
  status,
  profile,
  onRetry,
}: ShareStatusScreenProps) {
  const whatsappHref = buildWhatsAppHref(
    profile?.phone_whatsapp,
    'Halo Brian, tautan portofolio yang saya buka tidak dapat diakses. Mohon bantuannya untuk tautan baru.',
  );

  const StatusIcon =
    status.kind === 'expired'
      ? Clock
      : status.kind === 'ip_blocked' || status.kind === 'forbidden'
        ? ShieldAlert
        : status.kind === 'revoked' || status.kind === 'not_found'
          ? Link2Off
          : status.kind === 'network'
            ? WifiOff
            : AlertCircle;

  return (
    <main className="flex min-h-dvh flex-col justify-between bg-canvas px-6 py-8 text-ink sm:px-12 lg:px-16">
      <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
        <Link
          href="/"
          className="inline-flex items-center transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <BrandLogo
            variant="full"
            size="sm"
            title={
              profile?.brand_name && profile.brand_name !== 'Brian'
                ? profile.brand_name
                : 'Brian Chandra'
            }
            subtitle={profile?.tagline?.trim() || null}
          />
        </Link>
        <ThemeToggle variant="pill" />
      </header>

      <section className="mx-auto my-auto w-full max-w-2xl rounded-[var(--radius-lg)] border border-border bg-surface p-7 sm:p-10">
        <div className="space-y-5">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-danger/25 bg-danger-soft text-danger">
            <StatusIcon className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-3xl leading-[1.15] font-normal tracking-tight text-ink sm:text-4xl">
              {status.title}
            </h1>
            <p className="max-w-[58ch] text-sm leading-relaxed text-ink-muted sm:text-base">
              {status.description}
            </p>
          </div>

          <div className="space-y-4 border-t border-border pt-6">
            <p className="text-xs font-medium text-ink">
              Hubungi {profile?.full_name || 'Brian Chandra'} untuk bantuan akses:
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonPrimaryCls}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Hubungi via WhatsApp</span>
                </a>
              ) : null}

              {profile?.email ? (
                <a
                  href={`mailto:${profile.email}?subject=${encodeURIComponent('Permintaan Bantuan Akses Portofolio')}`}
                  className={buttonSecondaryCls}
                >
                  <Mail className="h-4 w-4 text-primary-ink" aria-hidden="true" />
                  <span>{profile.email}</span>
                </a>
              ) : null}

              {status.canRetry && onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className={buttonSecondaryCls}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Coba Muat Ulang</span>
                </button>
              ) : null}

              <Link href="/" className={buttonSecondaryCls}>
                Lihat Halaman Publik
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border pt-5 text-xs text-ink-muted">
        Brian Chandra — Fotografi Acara &amp; Pernikahan
      </footer>
    </main>
  );
}
