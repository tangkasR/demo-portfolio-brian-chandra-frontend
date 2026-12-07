'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { SpotlightCard, TiltMediaFrame } from '@/components/InteractiveSurface';
import { SkeletonImage } from '@/components/SkeletonImage';
import { EditorialCameraCanvas } from '@/modules/public/home/components/EditorialCameraCanvas';
import { LookbookHeader } from '@/modules/public/home/components/LookbookHeader';
import {
  SectionEmptyState,
  SectionErrorNotice,
  SectionLoadingSkeleton,
} from '@/modules/public/home/components/SectionState';
import type {
  PublicGear,
  PublicGearItem,
} from '@/modules/public/home/home.schema';

interface GearsSectionProps {
  brandName: string;
  gears: PublicGear[];
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

interface ActiveGearTarget {
  categoryId: string;
  itemId: string | null;
}

function getDefaultActiveItem(category: PublicGear): PublicGearItem | null {
  if (category.items.length === 0) {
    return null;
  }
  return (
    category.items.find((entry) => Boolean(entry.image_url?.trim())) ??
    category.items[0] ??
    null
  );
}

function resolveSelection(
  gears: PublicGear[],
  target: ActiveGearTarget | null,
): { category: PublicGear; item: PublicGearItem | null } | null {
  if (!target) {
    return null;
  }

  const category = gears.find((g) => g.id === target.categoryId) ?? null;
  if (!category) {
    return null;
  }

  const item = target.itemId
    ? category.items.find((entry) => entry.id === target.itemId) ??
      getDefaultActiveItem(category)
    : getDefaultActiveItem(category);

  return { category, item };
}

export function GearsSection({
  brandName,
  gears,
  isLoading,
  errorMessage,
  onRetry,
}: GearsSectionProps) {
  const [hoveredTarget, setHoveredTarget] = useState<ActiveGearTarget | null>(
    null,
  );
  const [selectedTarget, setSelectedTarget] = useState<ActiveGearTarget | null>(
    null,
  );
  const listRef = useRef<HTMLUListElement | null>(null);

  const normalizedGears = useMemo(
    () =>
      [...gears]
        .filter((category) => category.is_active !== false)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((category) => ({
          ...category,
          items: [...category.items]
            .filter((item) => item.is_active !== false)
            .sort((a, b) => a.sort_order - b.sort_order),
        })),
    [gears],
  );

  useEffect(() => {
    if (!selectedTarget) {
      return;
    }

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (listRef.current && target && !listRef.current.contains(target)) {
        setSelectedTarget(null);
        setHoveredTarget(null);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown, {
      passive: true,
    });
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [selectedTarget]);

  const activeSelection = useMemo(
    () =>
      resolveSelection(normalizedGears, hoveredTarget ?? selectedTarget),
    [normalizedGears, hoveredTarget, selectedTarget],
  );

  const activeCategory = activeSelection?.category ?? null;
  const activeItem = activeSelection?.item ?? null;
  const activeItemIndex =
    activeCategory && activeItem
      ? activeCategory.items.findIndex((entry) => entry.id === activeItem.id)
      : -1;

  const activeImageUrl = activeItem?.image_url?.trim() || null;
  const previewSrc = activeImageUrl || '/images/camera.jpg';
  const previewAlt =
    activeItem?.name ||
    activeCategory?.title ||
    'Kamera mirrorless dan lensa produksi studio';
  const isCustomGearPhoto = Boolean(activeImageUrl);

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

              {activeCategory ? (
                <div
                  key={`${activeCategory.id}-${activeItem?.id ?? 'cat'}`}
                  className="mx-auto max-w-sm space-y-1.5 text-center lg:mx-0 lg:text-left animate-fade-in"
                >
                  <div className="flex items-center justify-center gap-2 lg:justify-start">
                    <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-accent-ink">
                      {activeCategory.title}
                    </p>
                    {activeCategory.items.length > 1 && activeItemIndex >= 0 ? (
                      <span className="text-[11px] font-medium tabular-nums text-ink-muted">
                        &bull; {String(activeItemIndex + 1).padStart(2, '0')} /{' '}
                        {String(activeCategory.items.length).padStart(2, '0')}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="font-serif text-xl font-normal text-ink sm:text-2xl">
                    {activeItem ? activeItem.name : activeCategory.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {activeItem?.description ||
                      activeCategory.description ||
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
                  {normalizedGears.length > 0 ? (
                    <p className="font-serif text-xs italic text-accent-ink">
                      Arahkan kursor atau ketuk item perangkat untuk melihat
                      foto &amp; detail.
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

              {normalizedGears.length === 0 ? (
                <SectionEmptyState message="Daftar perangkat belum tersedia saat ini." />
              ) : (
                <ul
                  ref={listRef}
                  onMouseLeave={() => setHoveredTarget(null)}
                  className="max-h-[46dvh] space-y-2.5 overflow-y-auto border-t border-b border-border py-2.5 pr-1 book-reveal book-reveal-delay-1 sm:max-h-[52dvh]"
                >
                  {normalizedGears.map((gear, idx) => {
                    const isCategoryActive = activeCategory?.id === gear.id;
                    const defaultItem = getDefaultActiveItem(gear);

                    return (
                      <SpotlightCard
                        as="li"
                        key={gear.id}
                        onMouseEnter={() => {
                          setHoveredTarget((prev) => {
                            if (prev?.categoryId === gear.id) {
                              return prev;
                            }
                            return {
                              categoryId: gear.id,
                              itemId: defaultItem?.id ?? null,
                            };
                          });
                        }}
                        onMouseLeave={() => setHoveredTarget(null)}
                        className={`rounded-[var(--radius-md)] border px-3.5 py-3 transition-colors duration-200 sm:px-4 sm:py-3.5 ${
                          isCategoryActive
                            ? 'border-border-strong/85 bg-surface/70'
                            : 'border-transparent hover:border-border-strong/80 hover:bg-surface/65'
                        }`}
                      >
                        <div className="relative z-10 space-y-2.5">
                          <button
                            type="button"
                            onMouseEnter={() =>
                              setHoveredTarget({
                                categoryId: gear.id,
                                itemId: defaultItem?.id ?? null,
                              })
                            }
                            onClick={() =>
                              setSelectedTarget({
                                categoryId: gear.id,
                                itemId: defaultItem?.id ?? null,
                              })
                            }
                            aria-pressed={isCategoryActive}
                            className="group flex w-full items-center gap-4 text-left sm:gap-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          >
                            <span
                              className={`shrink-0 font-serif text-base italic tabular-nums transition-colors duration-200 ${
                                isCategoryActive
                                  ? 'text-accent'
                                  : 'text-accent-ink group-hover:text-accent'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>

                            <div className="min-w-0 flex-1">
                              <h3 className="font-serif text-xl font-normal text-ink sm:text-2xl">
                                {gear.title}
                              </h3>
                            </div>

                            {gear.items.length > 0 ? (
                              <span className="shrink-0 text-[11px] tabular-nums text-ink-muted">
                                {gear.items.length} unit
                              </span>
                            ) : null}
                          </button>

                          {gear.items.length > 0 ? (
                            <div className="flex flex-wrap gap-2 pl-8 sm:pl-10">
                              {gear.items.map((item) => {
                                const isItemActive = activeItem?.id === item.id;
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onMouseEnter={() =>
                                      setHoveredTarget({
                                        categoryId: gear.id,
                                        itemId: item.id,
                                      })
                                    }
                                    onClick={() =>
                                      setSelectedTarget({
                                        categoryId: gear.id,
                                        itemId: item.id,
                                      })
                                    }
                                    aria-pressed={isItemActive}
                                    className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                                      isItemActive
                                        ? 'border-primary/60 bg-primary-soft text-primary-ink'
                                        : 'border-border bg-canvas/55 text-ink-muted hover:border-border-strong hover:text-ink'
                                    }`}
                                  >
                                    {item.name}
                                  </button>
                                );
                              })}
                            </div>
                          ) : null}
                        </div>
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
