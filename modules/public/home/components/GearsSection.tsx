'use client';

import { useEffect, useRef, useState } from 'react';
import { SpotlightCard, TiltMediaFrame } from '@/components/InteractiveSurface';
import { SkeletonImage } from '@/components/SkeletonImage';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';
import {
  SectionEmptyState,
  SectionErrorNotice,
  SectionLoadingSkeleton,
} from '@/modules/public/home/components/SectionState';
import type { PublicGear } from '@/modules/public/home/home.schema';

interface GearsSectionProps {
  brandName: string;
  gears: PublicGear[];
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export function GearsSection({
  brandName,
  gears,
  isLoading,
  errorMessage,
  onRetry,
}: GearsSectionProps) {
  const [hoveredGearId, setHoveredGearId] = useState<string | null>(null);
  const [selectedGearId, setSelectedGearId] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    if (!selectedGearId) {
      return;
    }

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (listRef.current && target && !listRef.current.contains(target)) {
        setSelectedGearId(null);
        setHoveredGearId(null);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown, {
      passive: true,
    });
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [selectedGearId]);

  const activeGearId = hoveredGearId ?? selectedGearId;
  const activeGear = activeGearId
    ? gears.find((item) => item.id === activeGearId) ?? null
    : null;

  const previewSrc = activeGear?.image_url || '/images/camera.jpg';
  const previewAlt =
    activeGear?.title || 'Kamera mirrorless dan lensa produksi studio';
  const isCustomGearPhoto = Boolean(activeGear?.image_url);

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-surface-subtle text-ink">
      <EditorialCameraCanvas variant="gears" />

      <LookbookHeader brandName={brandName} sectionTitle="Perangkat" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-6 pt-2 pb-16 sm:px-12 sm:py-8 md:pb-10 lg:px-16">
        {isLoading ? (
          <SectionLoadingSkeleton variant="split" />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-5 lg:col-span-5 book-reveal-scale">
              <TiltMediaFrame
                showCorners={false}
                className="relative mx-auto aspect-[1.25] w-full max-w-[380px] lg:mx-0"
              >
                <svg width="0" height="0" className="absolute" aria-hidden="true">
                  <defs>
                    <clipPath
                      id="pbc-camera-steps"
                      clipPathUnits="objectBoundingBox"
                    >
                      <rect
                        x="0.39"
                        y="0"
                        width="0.485"
                        height="0.4"
                        rx="0.05"
                        ry="0.06"
                      />
                      <rect
                        x="0.14"
                        y="0.26"
                        width="0.86"
                        height="0.405"
                        rx="0.04"
                        ry="0.05"
                      />
                      <rect
                        x="0"
                        y="0.535"
                        width="0.82"
                        height="0.465"
                        rx="0.05"
                        ry="0.06"
                      />
                    </clipPath>
                  </defs>
                </svg>

                <div className="clip-camera-steps absolute inset-0 bg-canvas">
                  <SkeletonImage
                    key={previewSrc}
                    src={previewSrc}
                    alt={previewAlt}
                    fill
                    unoptimized={isCustomGearPhoto}
                    sizes="(min-width: 1024px) 36vw, 90vw"
                    className={`object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${
                      isCustomGearPhoto ? 'object-center' : 'object-[50%_45%]'
                    }`}
                  />
                </div>
              </TiltMediaFrame>

              {activeGear ? (
                <div
                  key={activeGear.id}
                  className="mx-auto max-w-sm space-y-1.5 text-center lg:mx-0 lg:text-left animate-fade-in"
                >
                  <h3 className="font-serif text-xl font-normal text-ink sm:text-2xl">
                    {activeGear.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {activeGear.description ||
                      'Perangkat produksi andalan untuk menjaga ketajaman dan kualitas visual di setiap liputan.'}
                  </p>
                </div>
              ) : (
                <div className="mx-auto max-w-sm space-y-1.5 text-center lg:mx-0 lg:text-left">
                  <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                    Perlengkapan optik dan kamera full-frame presisi untuk
                    menjaga ketajaman serta rentang dinamis di segala kondisi
                    pencahayaan.
                  </p>
                  {gears.length > 0 ? (
                    <p className="font-serif text-xs italic text-accent-ink">
                      Arahkan kursor atau ketuk perangkat untuk melihat foto
                      &amp; detail.
                    </p>
                  ) : null}
                </div>
              )}
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div className="space-y-3">
                <h2 className="font-serif text-[clamp(2.3rem,5vw,4.35rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                  Perangkat{' '}
                  <span className="italic text-primary-ink">Produksi</span>
                </h2>
                <p className="max-w-[50ch] text-xs leading-relaxed text-ink-muted sm:text-sm book-reveal book-reveal-delay-1">
                  Koleksi kamera utama, lensa cepat, dan tata cahaya terkalibrasi
                  yang dipilih untuk menjaga konsistensi warna dan ketajaman.
                </p>
              </div>

              {gears.length === 0 ? (
                <SectionEmptyState message="Daftar perangkat belum tersedia saat ini." />
              ) : (
                <ul
                  ref={listRef}
                  onMouseLeave={() => setHoveredGearId(null)}
                  className="space-y-2 border-t border-b border-border py-2 book-reveal book-reveal-delay-1"
                >
                  {gears.map((gear, idx) => {
                    const isActive = activeGear?.id === gear.id;

                    return (
                      <SpotlightCard
                        as="li"
                        key={gear.id}
                        onMouseEnter={() => setHoveredGearId(gear.id)}
                        onMouseLeave={() => setHoveredGearId(null)}
                        className={`group rounded-[var(--radius-md)] border transition-colors duration-200 ${
                          isActive
                            ? 'border-border-strong/85 bg-surface/70'
                            : 'border-transparent hover:border-border-strong/80 hover:bg-surface/65'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedGearId(gear.id)}
                          aria-pressed={isActive}
                          className="relative z-10 flex w-full items-center gap-4 px-3.5 py-3.5 text-left sm:gap-6 sm:px-4 sm:py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          <span
                            className={`shrink-0 font-serif text-base italic tabular-nums transition-colors duration-200 ${
                              isActive
                                ? 'text-accent'
                                : 'text-accent-ink group-hover:text-accent'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>

                          <div
                            className={`min-w-0 flex-1 transition-transform duration-200 ${
                              isActive
                                ? 'translate-x-1'
                                : 'group-hover:translate-x-1'
                            }`}
                          >
                            <h3 className="font-serif text-xl font-normal text-ink sm:text-2xl">
                              {gear.title}
                            </h3>
                          </div>
                        </button>
                      </SpotlightCard>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
