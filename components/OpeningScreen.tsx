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
            className="object-cover object-center opacity-55 dark:opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-canvas/70 via-canvas/65 to-canvas/90 dark:from-[#060a14]/70 dark:via-[#060a14]/45 dark:to-[#060a14]/90" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3.5 z-[5] border border-ink/12 sm:inset-6 dark:border-[#f8fafc]/12"
        />

        <EditorialCameraCanvas variant="profile" />

        <LookbookHeader
          brandName={brandName}
          tagline={tagline}
          sectionTitle="Portofolio"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 pb-12 text-center sm:px-12">
          <div className="flex max-w-3xl flex-col items-center space-y-5">
            {city ? (
              <div className="flex items-center gap-3 text-xs tracking-[0.22em] text-ink-muted book-reveal">
                <span className="h-px w-8 bg-accent/80" aria-hidden="true" />
                <span>{city}</span>
                <span className="h-px w-8 bg-accent/80" aria-hidden="true" />
              </div>
            ) : (
              <div
                className="h-px w-16 bg-accent book-line-reveal"
                aria-hidden="true"
              />
            )}

            <h1 className="font-serif text-[clamp(3.1rem,8.5vw,7.5rem)] leading-[0.88] font-normal tracking-[-0.03em] text-ink book-title-reveal">
              {fullName}
            </h1>

            {tagline ? (
              <p className="max-w-xl font-serif text-lg italic leading-snug text-primary-ink sm:text-2xl book-reveal book-reveal-delay-1">
                {tagline}
              </p>
            ) : null}

            <p className="max-w-md text-xs leading-relaxed text-ink-muted sm:text-sm book-reveal book-reveal-delay-2">
              Monograf dokumentasi pernikahan, potret editorial, dan perayaan
              privat dengan pendekatan sinematik yang tenang.
            </p>

            <div className="pt-3 book-reveal book-reveal-delay-3">
              <button
                type="button"
                onClick={(event) => {
                  event.currentTarget.blur();
                  onEnter();
                }}
                className="pbc-btn-sheen group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-[2px] border border-primary/80 bg-primary px-7 py-3 text-sm font-medium tracking-wide text-primary-foreground transition-[background-color,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-primary-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
