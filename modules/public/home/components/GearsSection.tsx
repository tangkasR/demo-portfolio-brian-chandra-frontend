'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { SpotlightCard, TiltMediaFrame } from '@/components/InteractiveSurface';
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

interface GearPreviewLayer {
  src: string;
  alt: string;
  isCustom: boolean;
}

function GearPreviewCrossfade({
  src,
  alt,
  isCustom,
  isLoading = false,
}: GearPreviewLayer & { isLoading?: boolean }) {
  const [baseLayer, setBaseLayer] = useState<GearPreviewLayer>({
    src,
    alt,
    isCustom,
  });
  const [baseLoaded, setBaseLoaded] = useState(false);
  const [readyIncomingSrc, setReadyIncomingSrc] = useState<string | null>(null);
  const baseImgRef = useRef<HTMLImageElement | null>(null);
  const incomingImgRef = useRef<HTMLImageElement | null>(null);
  const promoteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasIncoming = src !== baseLayer.src;
  const isIncomingVisible = hasIncoming && readyIncomingSrc === src;

  const schedulePromote = useCallback((nextLayer: GearPreviewLayer) => {
    setReadyIncomingSrc(nextLayer.src);
    if (promoteTimerRef.current) {
      clearTimeout(promoteTimerRef.current);
    }
    promoteTimerRef.current = setTimeout(() => {
      setBaseLayer(nextLayer);
      setBaseLoaded(true);
      setReadyIncomingSrc(null);
    }, 520);
  }, []);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      if (baseImgRef.current?.complete) {
        setBaseLoaded(true);
      }
    });
    return () => cancelAnimationFrame(frameId);
  }, [baseLayer.src]);

  useEffect(() => {
    if (!hasIncoming) {
      return;
    }

    const frameId = requestAnimationFrame(() => {
      if (incomingImgRef.current?.complete) {
        schedulePromote({ src, alt, isCustom });
      }
    });

    return () => {
      cancelAnimationFrame(frameId);
      if (promoteTimerRef.current) {
        clearTimeout(promoteTimerRef.current);
        promoteTimerRef.current = null;
      }
    };
  }, [hasIncoming, src, alt, isCustom, schedulePromote]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {!baseLoaded ? (
        <span
          aria-hidden="true"
          className="pbc-skeleton-shimmer pointer-events-none absolute inset-0 z-10 block"
        />
      ) : null}

      {isLoading ? (
        <>
          <span
            aria-hidden="true"
            className="pbc-skeleton-shimmer pointer-events-none absolute inset-0 z-20 block opacity-35"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 inline-flex items-center justify-center rounded-full bg-[#060a14]/65 p-1.5 text-[#e2c799] shadow-sm backdrop-blur-xs"
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          </span>
        </>
      ) : null}

      <Image
        ref={baseImgRef}
        src={baseLayer.src}
        alt={baseLayer.alt}
        fill
        priority
        unoptimized={baseLayer.isCustom}
        sizes="(min-width: 1024px) 36vw, 45vw"
        onLoad={() => setBaseLoaded(true)}
        onError={() => setBaseLoaded(true)}
        className={`object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${
          baseLayer.isCustom ? 'object-center' : 'object-[50%_45%]'
        } ${
          baseLoaded
            ? isLoading
              ? 'opacity-80 scale-100'
              : 'opacity-100 scale-100'
            : 'opacity-0 scale-100'
        }`}
      />

      {hasIncoming ? (
        <Image
          key={src}
          ref={incomingImgRef}
          src={src}
          alt={alt}
          fill
          priority
          unoptimized={isCustom}
          sizes="(min-width: 1024px) 36vw, 45vw"
          onLoad={() => schedulePromote({ src, alt, isCustom })}
          onError={() => schedulePromote({ src, alt, isCustom })}
          className={`z-10 object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isCustom ? 'object-center' : 'object-[50%_45%]'
          } ${
            isIncomingVisible
              ? isLoading
                ? 'opacity-80 scale-100'
                : 'opacity-100 scale-100'
              : 'opacity-0 scale-[1.04]'
          }`}
        />
      ) : null}
    </div>
  );
}

interface GearsSectionProps {
  brandName: string;
  tagline?: string | null;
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

function targetsEqual(
  a: ActiveGearTarget | null,
  b: ActiveGearTarget | null,
) {
  if (a === b) {
    return true;
  }
  if (!a || !b) {
    return false;
  }
  return a.categoryId === b.categoryId && a.itemId === b.itemId;
}

export function GearsSection({
  brandName,
  tagline,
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
  const [displayedTarget, setDisplayedTarget] =
    useState<ActiveGearTarget | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const listRef = useRef<HTMLUListElement | null>(null);
  const displayedTargetRef = useRef<ActiveGearTarget | null>(null);
  const pendingTargetRef = useRef<ActiveGearTarget | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const minDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preloadImgRef = useRef<HTMLImageElement | null>(null);
  const requestIdRef = useRef(0);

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

  const cancelPendingTransition = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (minDelayTimerRef.current) {
      clearTimeout(minDelayTimerRef.current);
      minDelayTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (preloadImgRef.current) {
      preloadImgRef.current.onload = null;
      preloadImgRef.current.onerror = null;
      preloadImgRef.current = null;
    }
    pendingTargetRef.current = null;
  }, []);

  const schedulePreviewChange = useCallback(
    (
      nextTarget: ActiveGearTarget | null,
      mode: 'hover' | 'click' | 'leave',
    ) => {
      if (targetsEqual(nextTarget, displayedTargetRef.current)) {
        requestIdRef.current += 1;
        cancelPendingTransition();
        setIsPreviewLoading(false);
        return;
      }

      if (
        mode !== 'click' &&
        pendingTargetRef.current !== null &&
        targetsEqual(nextTarget, pendingTargetRef.current)
      ) {
        return;
      }

      cancelPendingTransition();
      const requestId = ++requestIdRef.current;
      pendingTargetRef.current = nextTarget;
      setIsPreviewLoading(true);

      const resolvedNext = resolveSelection(normalizedGears, nextTarget);
      const nextSrc =
        resolvedNext?.item?.image_url?.trim() || '/images/camera.jpg';
      const debounceDelay = mode === 'click' ? 90 : mode === 'leave' ? 180 : 160;

      debounceTimerRef.current = setTimeout(() => {
        if (requestId !== requestIdRef.current) {
          return;
        }

        let minDelayReady = false;
        let imageReady = false;

        const tryCommit = () => {
          if (requestId !== requestIdRef.current) {
            return;
          }
          if (!minDelayReady || !imageReady) {
            return;
          }
          if (safetyTimerRef.current) {
            clearTimeout(safetyTimerRef.current);
            safetyTimerRef.current = null;
          }
          displayedTargetRef.current = nextTarget;
          pendingTargetRef.current = null;
          setDisplayedTarget(nextTarget);
          setIsPreviewLoading(false);
        };

        minDelayTimerRef.current = setTimeout(() => {
          minDelayReady = true;
          tryCommit();
        }, 140);

        safetyTimerRef.current = setTimeout(() => {
          minDelayReady = true;
          imageReady = true;
          tryCommit();
        }, 3500);

        if (typeof window === 'undefined') {
          imageReady = true;
          tryCommit();
          return;
        }

        const preloadImg = new window.Image();
        preloadImgRef.current = preloadImg;

        const markImageDone = () => {
          preloadImg.onload = null;
          preloadImg.onerror = null;
          if (requestId !== requestIdRef.current) {
            return;
          }
          imageReady = true;
          tryCommit();
        };

        preloadImg.onload = markImageDone;
        preloadImg.onerror = markImageDone;
        preloadImg.src = nextSrc;

        if (preloadImg.complete) {
          markImageDone();
        }
      }, debounceDelay);
    },
    [cancelPendingTransition, normalizedGears],
  );

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      cancelPendingTransition();
    };
  }, [cancelPendingTransition]);

  useEffect(() => {
    if (!selectedTarget) {
      return;
    }

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (listRef.current && target && !listRef.current.contains(target)) {
        setSelectedTarget(null);
        setHoveredTarget(null);
        schedulePreviewChange(null, 'leave');
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown, {
      passive: true,
    });
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [selectedTarget, schedulePreviewChange]);

  const activeSelection = useMemo(
    () =>
      resolveSelection(normalizedGears, hoveredTarget ?? selectedTarget),
    [normalizedGears, hoveredTarget, selectedTarget],
  );

  const activeCategory = activeSelection?.category ?? null;
  const activeItem = activeSelection?.item ?? null;

  const previewSelection = useMemo(
    () => resolveSelection(normalizedGears, displayedTarget),
    [normalizedGears, displayedTarget],
  );

  const previewCategory = previewSelection?.category ?? null;
  const previewItem = previewSelection?.item ?? null;
  const previewItemIndex =
    previewCategory && previewItem
      ? previewCategory.items.findIndex((entry) => entry.id === previewItem.id)
      : -1;

  const previewImageUrl = previewItem?.image_url?.trim() || null;
  const previewSrc = previewImageUrl || '/images/camera.jpg';
  const previewAlt =
    previewItem?.name ||
    previewCategory?.title ||
    'Kamera mirrorless dan lensa produksi studio';
  const isCustomGearPhoto = Boolean(previewImageUrl);

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-surface-subtle text-ink">
      <EditorialCameraCanvas variant="gears" />

      <LookbookHeader
        brandName={brandName}
        tagline={tagline}
        sectionTitle="Perangkat"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-start px-5 pt-3 pb-24 sm:px-10 sm:pt-7 sm:pb-10 md:pb-8 lg:px-14 lg:pt-[6dvh]">
        {isLoading ? (
          <SectionLoadingSkeleton variant="split" />
        ) : errorMessage ? (
          <div className="w-full">
            <SectionErrorNotice message={errorMessage} onRetry={onRetry} />
          </div>
        ) : (
          <div className="grid w-full grid-cols-12 items-start gap-y-4 sm:gap-y-5 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-0">
            <div className="col-span-12 space-y-1.5 lg:col-span-7 lg:col-start-6 lg:row-start-1">
              <h2 className="font-serif text-[clamp(2rem,3.8vw,3.35rem)] leading-[0.98] font-normal tracking-[-0.025em] text-ink book-title-reveal">
                Perangkat{' '}
                <span className="italic text-primary-ink">Produksi</span>
              </h2>
              <p className="line-clamp-2 max-w-[52ch] text-xs leading-relaxed text-ink-muted sm:text-sm lg:line-clamp-none book-reveal book-reveal-delay-1">
                Koleksi kamera utama, lensa cepat, dan tata cahaya terkalibrasi
                yang dipilih untuk menjaga konsistensi warna dan ketajaman.
              </p>
            </div>

            <div className="col-span-12 grid grid-cols-12 items-center gap-3.5 rounded-[var(--radius-md)] bg-surface/45 p-3.5 sm:gap-6 sm:p-5 lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block lg:space-y-4 lg:rounded-none lg:bg-transparent lg:p-0 book-reveal-scale">
              <div className="col-span-6 sm:col-span-5 lg:w-full">
                <TiltMediaFrame
                  showCorners={false}
                  className="relative aspect-[4/3] w-full lg:aspect-[1.25] lg:max-w-[380px]"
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

                  <div className="clip-camera-steps-lg absolute inset-0 overflow-hidden rounded-[2px] bg-canvas lg:rounded-none">
                    <GearPreviewCrossfade
                      src={previewSrc}
                      alt={previewAlt}
                      isCustom={isCustomGearPhoto}
                      isLoading={isPreviewLoading}
                    />
                  </div>
                </TiltMediaFrame>
              </div>

              <div
                className={`col-span-6 sm:col-span-7 lg:w-full transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isPreviewLoading
                    ? 'translate-y-1 opacity-45'
                    : 'translate-y-0 opacity-100'
                }`}
              >
                {previewCategory ? (
                  <div
                    key={`${previewCategory.id}-${previewItem?.id ?? 'cat'}`}
                    className="max-w-sm space-y-1 text-left lg:pt-1 animate-fade-in"
                  >
                    <div className="flex items-center justify-start gap-2">
                      <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-accent-ink sm:text-[11px]">
                        {previewCategory.title}
                      </p>
                      {previewCategory.items.length > 1 && previewItemIndex >= 0 ? (
                        <span className="hidden text-[11px] font-medium tabular-nums text-ink-muted lg:inline">
                          &bull; {String(previewItemIndex + 1).padStart(2, '0')} /{' '}
                          {String(previewCategory.items.length).padStart(2, '0')}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="font-serif text-base leading-snug font-normal text-ink sm:text-xl">
                      {previewItem ? previewItem.name : previewCategory.title}
                    </h3>
                    <p className="line-clamp-2 text-[11.5px] leading-snug text-ink-muted sm:text-xs lg:line-clamp-none">
                      {previewItem?.description ||
                        previewCategory.description ||
                        'Perangkat produksi andalan untuk menjaga ketajaman dan kualitas visual di setiap liputan.'}
                    </p>
                  </div>
                ) : (
                  <div className="max-w-sm space-y-1 text-left lg:pt-1">
                    <p className="text-[11.5px] leading-snug text-ink-muted sm:text-xs lg:hidden">
                      Kamera full-frame, lensa cepat, dan tata cahaya presisi.
                    </p>
                    <p className="hidden text-xs leading-snug text-ink-muted lg:block">
                      Perlengkapan optik dan kamera full-frame presisi untuk
                      menjaga ketajaman serta rentang dinamis di segala kondisi
                      pencahayaan.
                    </p>
                    {normalizedGears.length > 0 ? (
                      <p className="font-serif text-[11.5px] italic text-accent-ink sm:text-xs">
                        <span className="lg:hidden">
                          Ketuk item di bawah untuk lihat foto.
                        </span>
                        <span className="hidden lg:inline">
                          Arahkan kursor atau ketuk item perangkat untuk melihat
                          foto &amp; detail.
                        </span>
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            </div>

            <div className="col-span-12 lg:col-span-7 lg:col-start-6 lg:row-start-2 lg:mt-4">
              {normalizedGears.length === 0 ? (
                <SectionEmptyState message="Daftar perangkat belum tersedia saat ini." />
              ) : (
                <ul
                  ref={listRef}
                  onMouseLeave={() => {
                    setHoveredTarget(null);
                    schedulePreviewChange(selectedTarget, 'leave');
                  }}
                  className="pbc-dim-list -mx-3 -mt-3 -mb-8 grid grid-cols-1 gap-2.5 px-3 pt-3 pb-8 sm:grid-cols-2 sm:gap-3 lg:-mx-5 lg:-mt-3 lg:-mb-10 lg:block lg:max-h-[calc(60dvh+3.25rem)] lg:space-y-2.5 lg:overflow-y-auto lg:px-5 lg:pt-3 lg:pb-10 book-reveal book-reveal-delay-1"
                >
                  {normalizedGears.map((gear) => {
                    const isCategoryActive = activeCategory?.id === gear.id;
                    const defaultItem = getDefaultActiveItem(gear);
                    const categoryTarget: ActiveGearTarget = {
                      categoryId: gear.id,
                      itemId: defaultItem?.id ?? null,
                    };

                    return (
                      <SpotlightCard
                        as="li"
                        variant="lumen"
                        active={isCategoryActive}
                        key={gear.id}
                        onMouseEnter={() => {
                          if (hoveredTarget?.categoryId !== gear.id) {
                            setHoveredTarget(categoryTarget);
                            schedulePreviewChange(categoryTarget, 'hover');
                          }
                        }}
                        className="group rounded-[var(--radius-md)] px-4 py-3"
                      >
                        <div className="relative z-10 space-y-2">
                          <button
                            type="button"
                            onMouseEnter={() => {
                              setHoveredTarget(categoryTarget);
                              schedulePreviewChange(categoryTarget, 'hover');
                            }}
                            onClick={() => {
                              setSelectedTarget(categoryTarget);
                              schedulePreviewChange(categoryTarget, 'click');
                            }}
                            aria-pressed={isCategoryActive}
                            className="flex w-full items-baseline justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          >
                            <h3 className="pbc-lumen-title font-serif text-[18px] font-normal text-ink sm:text-xl">
                              {gear.title}
                            </h3>
                          </button>

                          {gear.items.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-2">
                              {gear.items.map((item) => {
                                const isItemActive = activeItem?.id === item.id;
                                const itemTarget: ActiveGearTarget = {
                                  categoryId: gear.id,
                                  itemId: item.id,
                                };
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onMouseEnter={() => {
                                      setHoveredTarget(itemTarget);
                                      schedulePreviewChange(
                                        itemTarget,
                                        'hover',
                                      );
                                    }}
                                    onClick={() => {
                                      setSelectedTarget(itemTarget);
                                      schedulePreviewChange(
                                        itemTarget,
                                        'click',
                                      );
                                    }}
                                    aria-pressed={isItemActive}
                                    className={`inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-[background-color,color,box-shadow,transform] duration-200 hover:-translate-y-0.5 active:scale-[0.97] sm:text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                                      isItemActive
                                        ? 'bg-primary-soft text-primary-ink shadow-[0_0_0_1px_color-mix(in_srgb,var(--pbc-accent)_45%,transparent)]'
                                        : 'bg-canvas/55 text-ink-muted hover:bg-surface hover:text-ink'
                                    }`}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                                        isItemActive
                                          ? 'bg-accent shadow-[0_0_8px_var(--pbc-accent)]'
                                          : 'bg-border-strong'
                                      }`}
                                    />
                                    <span>{item.name}</span>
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
