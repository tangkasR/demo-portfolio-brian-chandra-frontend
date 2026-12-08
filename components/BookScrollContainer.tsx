'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export interface BookSectionItem {
  id: string;
  label: string;
  themeVariant?: 'dark-overlay' | 'adaptive';
  render: () => ReactNode;
}

export interface BookScrollContextValue {
  activeIndex: number;
  totalSections: number;
  goToSection: (index: number) => void;
  nextSection: () => void;
  prevSection: () => void;
}

const BookScrollContext = createContext<BookScrollContextValue | null>(null);

export function useBookScroll(): BookScrollContextValue {
  const ctx = useContext(BookScrollContext);
  if (!ctx) {
    throw new Error('useBookScroll harus dipanggil di dalam BookScrollContainer.');
  }
  return ctx;
}

export function useOptionalBookScroll(): BookScrollContextValue | null {
  return useContext(BookScrollContext);
}

interface BookScrollContainerProps {
  sections: BookSectionItem[];
  initialIndex?: number;
  disabled?: boolean;
  activeSectionId?: string;
  onActiveSectionChange?: (sectionId: string, index: number) => void;
}

const BOUNDARY_TOLERANCE_PX = 2;
const WHEEL_THRESHOLD_PX = 28;
const TOUCH_THRESHOLD_PX = 44;
const TRANSITION_LOCK_MS = 580;

export function BookScrollContainer({
  sections,
  initialIndex = 0,
  disabled = false,
  activeSectionId,
  onActiveSectionChange,
}: BookScrollContainerProps) {
  const totalSections = sections.length;
  const safeInitial = Math.min(Math.max(0, initialIndex), Math.max(0, totalSections - 1));

  const [uncontrolledActiveIndex, setUncontrolledActiveIndex] = useState(safeInitial);
  const controlledIndex = activeSectionId
    ? sections.findIndex((section) => section.id === activeSectionId)
    : -1;
  const clampedActiveIndex =
    controlledIndex >= 0
      ? controlledIndex
      : Math.min(uncontrolledActiveIndex, Math.max(0, totalSections - 1));

  const activeIndexRef = useRef(clampedActiveIndex);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const isLockedRef = useRef(false);
  const wheelDeltaRef = useRef(0);
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchBoundaryAtStartRef = useRef<{ atTop: boolean; atBottom: boolean }>({
    atTop: true,
    atBottom: true,
  });

  useEffect(() => {
    activeIndexRef.current = clampedActiveIndex;
    const current = sections[clampedActiveIndex];
    const activeEl = current ? sectionRefs.current.get(current.id) : undefined;
    if (activeEl) {
      activeEl.scrollTop = 0;
    }
  }, [clampedActiveIndex, activeSectionId, sections]);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) {
        clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  const activeSection = sections[clampedActiveIndex];
  const activeThemeVariant = activeSection?.themeVariant ?? 'adaptive';
  const isDarkOverlay = activeThemeVariant === 'dark-overlay';

  useEffect(() => {
    const container = containerRef.current;
    if (!container || disabled || isDarkOverlay) {
      if (container) {
        container.dataset.pointerVisible = 'false';
        container.dataset.pointerHover = 'default';
        container.dataset.pointerPress = 'false';
      }
      return;
    }

    const canTrackPointer =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canTrackPointer) {
      return;
    }

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId: number | null = null;

    const tick = () => {
      currentX += (targetX - currentX) * 0.17;
      currentY += (targetY - currentY) * 0.17;

      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;
      const parallaxX = ((currentX / width) - 0.5) * 2;
      const parallaxY = ((currentY / height) - 0.5) * 2;

      container.style.setProperty('--cursor-x', `${currentX.toFixed(1)}px`);
      container.style.setProperty('--cursor-y', `${currentY.toFixed(1)}px`);
      container.style.setProperty('--parallax-x', parallaxX.toFixed(4));
      container.style.setProperty('--parallax-y', parallaxY.toFixed(4));

      const dist = Math.hypot(targetX - currentX, targetY - currentY);
      if (dist > 0.25) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }
      targetX = event.clientX;
      targetY = event.clientY;
      container.style.setProperty('--cursor-dot-x', `${event.clientX.toFixed(1)}px`);
      container.style.setProperty('--cursor-dot-y', `${event.clientY.toFixed(1)}px`);
      container.dataset.pointerVisible = 'true';

      const targetEl = event.target as HTMLElement | null;
      const cursorTarget = targetEl?.closest<HTMLElement>(
        '[data-cursor], a, button, video',
      );
      if (cursorTarget?.dataset.cursor === 'media' || cursorTarget?.tagName === 'VIDEO') {
        container.dataset.pointerHover = 'media';
      } else if (cursorTarget?.dataset.cursor === 'card') {
        container.dataset.pointerHover = 'card';
      } else if (cursorTarget) {
        container.dataset.pointerHover = 'interactive';
      } else {
        container.dataset.pointerHover = 'default';
      }

      scheduleTick();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }
      container.dataset.pointerPress = 'true';
    };

    const handlePointerUp = () => {
      container.dataset.pointerPress = 'false';
    };

    const handlePointerLeave = () => {
      container.dataset.pointerVisible = 'false';
      container.dataset.pointerHover = 'default';
      container.dataset.pointerPress = 'false';
      container.style.setProperty('--parallax-x', '0');
      container.style.setProperty('--parallax-y', '0');
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });
    container.addEventListener('pointerup', handlePointerUp, { passive: true });
    container.addEventListener('pointercancel', handlePointerUp, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      container.removeEventListener('pointerup', handlePointerUp);
      container.removeEventListener('pointercancel', handlePointerUp);
      container.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [disabled, isDarkOverlay]);

  const triggerLock = useCallback(() => {
    isLockedRef.current = true;
    wheelDeltaRef.current = 0;
    if (containerRef.current) {
      containerRef.current.dataset.transitioning = 'true';
    }
    if (lockTimerRef.current) {
      clearTimeout(lockTimerRef.current);
    }
    lockTimerRef.current = setTimeout(() => {
      isLockedRef.current = false;
      wheelDeltaRef.current = 0;
      if (containerRef.current) {
        containerRef.current.dataset.transitioning = 'false';
      }
    }, TRANSITION_LOCK_MS);
  }, []);

  const goToSection = useCallback(
    (targetIndex: number) => {
      if (totalSections === 0 || disabled) {
        return;
      }

      const clamped = Math.min(Math.max(0, targetIndex), totalSections - 1);
      if (clamped === activeIndexRef.current) {
        return;
      }

      const targetSection = sections[clamped];
      const targetEl = targetSection
        ? sectionRefs.current.get(targetSection.id)
        : undefined;
      if (targetEl) {
        targetEl.scrollTop = 0;
      }

      activeIndexRef.current = clamped;
      if (activeSectionId === undefined) {
        setUncontrolledActiveIndex(clamped);
      }
      if (targetSection) {
        onActiveSectionChange?.(targetSection.id, clamped);
      }
      triggerLock();
    },
    [
      activeSectionId,
      disabled,
      onActiveSectionChange,
      sections,
      totalSections,
      triggerLock,
    ],
  );

  const nextSection = useCallback(() => {
    goToSection(activeIndexRef.current + 1);
  }, [goToSection]);

  const prevSection = useCallback(() => {
    goToSection(activeIndexRef.current - 1);
  }, [goToSection]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || totalSections === 0 || disabled) {
      return;
    }

    const getActiveBounds = () => {
      const current = sections[activeIndexRef.current];
      const el = current ? sectionRefs.current.get(current.id) : undefined;
      if (!el) {
        return { hasOverflow: false, atTop: true, atBottom: true };
      }
      const hasOverflow = el.scrollHeight - el.clientHeight > BOUNDARY_TOLERANCE_PX;
      const atTop = el.scrollTop <= BOUNDARY_TOLERANCE_PX;
      const atBottom =
        el.scrollTop + el.clientHeight >= el.scrollHeight - BOUNDARY_TOLERANCE_PX;
      return { hasOverflow, atTop, atBottom };
    };

    const handleWheel = (event: WheelEvent) => {
      if (document.querySelector('[role="dialog"]')) {
        return;
      }
      if (Math.abs(event.deltaY) < 2) {
        return;
      }

      const direction = event.deltaY > 0 ? 1 : -1;
      const { hasOverflow, atTop, atBottom } = getActiveBounds();

      if (hasOverflow) {
        if (direction > 0 && !atBottom) {
          wheelDeltaRef.current = 0;
          return;
        }
        if (direction < 0 && !atTop) {
          wheelDeltaRef.current = 0;
          return;
        }
      }

      const targetIndex = activeIndexRef.current + direction;
      if (targetIndex < 0 || targetIndex >= totalSections) {
        return;
      }

      event.preventDefault();

      if (isLockedRef.current) {
        return;
      }

      const sameDirection =
        wheelDeltaRef.current === 0 ||
        Math.sign(wheelDeltaRef.current) === direction;
      wheelDeltaRef.current = sameDirection
        ? wheelDeltaRef.current + event.deltaY
        : event.deltaY;

      if (Math.abs(wheelDeltaRef.current) >= WHEEL_THRESHOLD_PX) {
        goToSection(targetIndex);
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        touchStartYRef.current = null;
        touchStartXRef.current = null;
        return;
      }
      touchStartYRef.current = event.touches[0].clientY;
      touchStartXRef.current = event.touches[0].clientX;
      const { atTop, atBottom } = getActiveBounds();
      touchBoundaryAtStartRef.current = { atTop, atBottom };
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (document.querySelector('[role="dialog"]')) {
        touchStartYRef.current = null;
        touchStartXRef.current = null;
        return;
      }
      if (
        touchStartYRef.current === null ||
        touchStartXRef.current === null ||
        isLockedRef.current
      ) {
        touchStartYRef.current = null;
        touchStartXRef.current = null;
        return;
      }

      const endTouch = event.changedTouches[0];
      const endY = endTouch?.clientY;
      const endX = endTouch?.clientX;
      if (typeof endY !== 'number' || typeof endX !== 'number') {
        touchStartYRef.current = null;
        touchStartXRef.current = null;
        return;
      }

      const deltaY = touchStartYRef.current - endY;
      const deltaX = touchStartXRef.current - endX;
      touchStartYRef.current = null;
      touchStartXRef.current = null;

      if (
        Math.abs(deltaX) > Math.abs(deltaY) ||
        Math.abs(deltaY) < TOUCH_THRESHOLD_PX
      ) {
        return;
      }

      const direction = deltaY > 0 ? 1 : -1;
      const { hasOverflow, atTop, atBottom } = getActiveBounds();

      if (hasOverflow) {
        if (direction > 0 && !(touchBoundaryAtStartRef.current.atBottom && atBottom)) {
          return;
        }
        if (direction < 0 && !(touchBoundaryAtStartRef.current.atTop && atTop)) {
          return;
        }
      }

      goToSection(activeIndexRef.current + direction);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (isLockedRef.current) {
        return;
      }

      const { hasOverflow, atTop, atBottom } = getActiveBounds();

      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        if (hasOverflow && !atBottom) {
          return;
        }
        if (activeIndexRef.current < totalSections - 1) {
          event.preventDefault();
          goToSection(activeIndexRef.current + 1);
        }
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        if (hasOverflow && !atTop) {
          return;
        }
        if (activeIndexRef.current > 0) {
          event.preventDefault();
          goToSection(activeIndexRef.current - 1);
        }
      } else if (event.key === 'Home') {
        event.preventDefault();
        goToSection(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goToSection(totalSections - 1);
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('wheel', handleWheel);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [disabled, goToSection, sections, totalSections]);

  const contextValue = useMemo<BookScrollContextValue>(
    () => ({
      activeIndex: clampedActiveIndex,
      totalSections,
      goToSection,
      nextSection,
      prevSection,
    }),
    [clampedActiveIndex, totalSections, goToSection, nextSection, prevSection],
  );

  return (
    <BookScrollContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        aria-hidden={disabled}
        inert={disabled}
        data-pointer-visible="false"
        data-pointer-hover="default"
        data-pointer-press="false"
        data-transitioning="false"
        className="relative h-dvh w-full overflow-hidden bg-canvas text-ink"
      >
        {/* Cahaya ambient & reticle optik yang mengikuti kursor di perangkat desktop */}
        {!disabled && !isDarkOverlay ? (
          <>
            <div aria-hidden="true" className="pbc-pointer-aura" />
            <div aria-hidden="true" className="pbc-pointer-reticle" />
            <div aria-hidden="true" className="pbc-pointer-dot" />
          </>
        ) : null}

        {sections.map((section, index) => {
          const isActive = index === clampedActiveIndex;
          const isBefore = index < clampedActiveIndex;
          const isNearActive = Math.abs(index - clampedActiveIndex) <= 1;

          const stateCls = isActive
            ? 'z-20 translate-y-0 opacity-100 pointer-events-auto'
            : isBefore
              ? 'z-10 -translate-y-9 opacity-0 pointer-events-none'
              : 'z-10 translate-y-9 opacity-0 pointer-events-none';

          return (
            <section
              key={section.id}
              aria-label={section.label}
              aria-hidden={!isActive}
              data-active={isActive && !disabled ? 'true' : 'false'}
              ref={(node) => {
                if (node) {
                  sectionRefs.current.set(section.id, node as HTMLDivElement);
                } else {
                  sectionRefs.current.delete(section.id);
                }
              }}
              className={`book-section-layer absolute inset-0 h-dvh w-full overflow-y-auto overscroll-y-contain transition-[transform,opacity] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isNearActive ? 'will-change-[transform,opacity]' : ''
              } ${stateCls}`}
            >
              {section.render()}
            </section>
          );
        })}

        {/* Indikator titik bab desktop */}
        {!disabled && totalSections > 1 ? (
          <nav
            aria-label="Navigasi bab halaman"
            className="fixed top-1/2 right-4 z-50 hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex lg:right-6"
          >
            {sections.map((section, index) => {
              const isActive = index === clampedActiveIndex;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => goToSection(index)}
                  aria-label={`Buka bagian ${section.label}`}
                  aria-current={isActive ? 'step' : undefined}
                  title={section.label}
                  className="group flex items-center gap-2.5 rounded-full py-1 pl-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span
                    className={`pointer-events-none translate-x-2 text-xs font-medium opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 ${
                      isDarkOverlay ? 'text-[#f8fafc]' : 'text-ink'
                    }`}
                  >
                    {section.label}
                  </span>
                  <span
                    className={`block rounded-full transition-[width,height,background-color,opacity] duration-200 ${
                      isActive
                        ? isDarkOverlay
                          ? 'h-6 w-2 bg-[#d4b483]'
                          : 'h-6 w-2 bg-primary'
                        : isDarkOverlay
                          ? 'h-2 w-2 bg-[#f8fafc]/45 group-hover:bg-[#f8fafc]/85'
                          : 'h-2 w-2 bg-border-strong group-hover:bg-ink-muted'
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        ) : null}

        {/* Navigasi Up & Down mengambang khusus mobile bergaya Opening Screen Project */}
        {!disabled && totalSections > 1 ? (
          <div
            className={`fixed right-3 bottom-3 z-50 flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 backdrop-blur-md md:hidden ${
              isDarkOverlay
                ? 'border-[#f8fafc]/20 bg-[#0b111e]/75 text-[#f8fafc]'
                : 'border-border/70 bg-surface/55 text-ink dark:border-[#f8fafc]/20 dark:bg-[#0b111e]/65 dark:text-[#f8fafc]'
            }`}
          >
            <button
              type="button"
              onClick={prevSection}
              disabled={clampedActiveIndex === 0}
              aria-label="Bagian sebelumnya"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35 ${
                isDarkOverlay
                  ? 'text-[#f8fafc] hover:bg-[#f8fafc]/10'
                  : 'hover:bg-surface-subtle/60 dark:hover:bg-[#f8fafc]/10'
              }`}
            >
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={nextSection}
              disabled={clampedActiveIndex === totalSections - 1}
              aria-label="Bagian berikutnya"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35 ${
                isDarkOverlay
                  ? 'text-[#f8fafc] hover:bg-[#f8fafc]/10'
                  : 'hover:bg-surface-subtle/60 dark:hover:bg-[#f8fafc]/10'
              }`}
            >
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </BookScrollContext.Provider>
  );
}
