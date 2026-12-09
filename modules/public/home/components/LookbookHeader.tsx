'use client';

import Link from 'next/link';
import { useOptionalBookScroll } from '@/components/BookScrollContainer';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';

interface LookbookHeaderProps {
  brandName: string;
  tagline?: string | null;
  sectionTitle: string;
  tone?: 'adaptive' | 'on-dark';
  onBrandClick?: () => void;
}

export function LookbookHeader({
  brandName,
  tagline,
  sectionTitle,
  tone = 'adaptive',
  onBrandClick,
}: LookbookHeaderProps) {
  const bookScroll = useOptionalBookScroll();
  const displayTitle = brandName === 'Brian' ? 'Brian Chandra' : brandName;
  const displaySubtitle = tagline?.trim() || null;
  const isOnDark = tone === 'on-dark';
  const handleBrandAction = onBrandClick ?? (bookScroll ? () => bookScroll.goToSection(0) : undefined);

  const logoElement = (
    <>
      <span className="inline-flex sm:hidden">
        <BrandLogo
          variant="compact"
          size="sm"
          tone={isOnDark ? 'on-dark' : 'adaptive'}
          title={displayTitle}
          subtitle={displaySubtitle}
        />
      </span>
      <span className="hidden sm:inline-flex">
        <BrandLogo
          variant="full"
          size="sm"
          tone={isOnDark ? 'on-dark' : 'adaptive'}
          title={displayTitle}
          subtitle={displaySubtitle}
        />
      </span>
    </>
  );

  return (
    <header
      className={`lookbook-header-flow relative z-20 flex shrink-0 items-center justify-between gap-3 bg-transparent px-4 py-2.5 sm:gap-4 sm:px-10 sm:py-3.5 lg:px-14 ${
        isOnDark ? 'text-[#f8fafc]' : 'text-ink'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
        {handleBrandAction ? (
          <button
            type="button"
            onClick={handleBrandAction}
            aria-label={`Kembali ke profil ${displayTitle}`}
            className="inline-flex min-h-10 shrink-0 items-center rounded-[var(--radius-sm)] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {logoElement}
          </button>
        ) : (
          <div className="inline-flex min-h-10 shrink-0 items-center">
            {logoElement}
          </div>
        )}

        <span
          className={`h-3.5 w-px shrink-0 ${
            isOnDark ? 'bg-[#f8fafc]/20' : 'bg-border-strong'
          }`}
          aria-hidden="true"
        />

        <span
          className={`max-w-[130px] truncate text-xs font-medium sm:max-w-none ${
            isOnDark ? 'text-[#cbd5e1]' : 'text-ink-muted'
          }`}
        >
          {sectionTitle}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3.5">
        <ThemeToggle
          variant="icon"
          className={
            isOnDark
              ? '!border-[#f8fafc]/20 !bg-[#0f172a]/70 !text-[#f8fafc] hover:!border-[#f8fafc]/40 hover:!bg-[#182338]'
              : ''
          }
        />
        <Link
          href="/pbc-login"
          className={`inline-flex min-h-10 items-center whitespace-nowrap px-1.5 text-xs font-medium transition-colors ${
            isOnDark
              ? 'text-[#cbd5e1] hover:text-[#d4b483]'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Masuk Studio
        </Link>
      </div>
    </header>
  );
}
