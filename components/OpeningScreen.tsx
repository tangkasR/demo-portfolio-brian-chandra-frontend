'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SkeletonImage } from '@/components/SkeletonImage';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';

export interface OpeningScreenProps {
  isOpen: boolean;
  onEnter: () => void;
  brandName: string;
  fullName: string;
  tagline?: string | null;
  city?: string | null;
  ctaLabel?: string;
  imageSrc?: string;
  imageAlt?: string;
}

const EXIT_DURATION_MS = 720;

export function OpeningScreen({
  isOpen,
  onEnter,
  brandName,
  fullName,
  tagline,
  city,
  ctaLabel = 'Buka Portfolio',
  imageSrc = '/images/opening-cover.webp',
  imageAlt = 'Suasana senja arsitektural studio fotografi Brian Chandra bernuansa biru dan sampanye hangat',
}: OpeningScreenProps) {
  const [isDismissed, setIsDismissed] = useState(!isOpen);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      return;
    }

    const activeEl = document.activeElement;
    if (
      activeEl instanceof HTMLElement &&
      containerRef.current?.contains(activeEl)
    ) {
      activeEl.blur();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen || isDismissed) {
      return;
    }

    const timer = setTimeout(() => {
      setIsDismissed(true);
    }, EXIT_DURATION_MS);

    return () => clearTimeout(timer);
  }, [isOpen, isDismissed]);

  if (!isOpen && isDismissed) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Halaman pembuka portofolio"
      inert={!isOpen}
      data-active={isOpen ? 'true' : 'false'}
      className={`fixed inset-0 z-[55] h-dvh w-full overflow-hidden bg-canvas text-ink transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-opacity motion-reduce:duration-200 ${
        isOpen
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="relative flex h-dvh w-full flex-col justify-between overflow-y-auto overscroll-y-contain">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <SkeletonImage
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-50 dark:opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-canvas/95 via-canvas/60 to-canvas/35 dark:from-[#0b111e]/95 dark:via-[#0b111e]/50 dark:to-[#0b111e]/40" />
        </div>

        <EditorialCameraCanvas variant="profile" />

        <LookbookHeader brandName={brandName} sectionTitle="Portofolio" />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-end px-6 pb-10 sm:px-12 sm:pb-14 lg:px-16">
          <div className="max-w-2xl space-y-5">
            <div
              className="h-px w-14 bg-accent book-line-reveal"
              aria-hidden="true"
            />

            <h1 className="font-serif text-[clamp(2.85rem,7.2vw,6.25rem)] leading-[0.94] font-normal tracking-[-0.025em] text-ink book-title-reveal">
              {fullName}
            </h1>

            {tagline ? (
              <p className="font-serif text-xl italic leading-snug text-primary-ink sm:text-2xl book-reveal book-reveal-delay-1">
                {tagline}
              </p>
            ) : null}

            {city ? (
              <p className="text-sm text-ink-muted book-reveal book-reveal-delay-2">
                Berbasis di {city} — Dokumentasi acara dan pernikahan pilihan.
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-4 pt-3 book-reveal book-reveal-delay-3">
              <button
                type="button"
                onClick={(event) => {
                  event.currentTarget.blur();
                  onEnter();
                }}
                className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-primary-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
