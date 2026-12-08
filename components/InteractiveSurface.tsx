'use client';

import type { MouseEvent, PointerEvent, ReactNode } from 'react';

interface SpotlightCardProps {
  as?: 'div' | 'li' | 'article';
  variant?: 'default' | 'lumen';
  active?: boolean;
  children: ReactNode;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function SpotlightCard({
  as = 'div',
  variant = 'default',
  active = false,
  children,
  className = '',
  onMouseEnter,
  onMouseLeave,
}: SpotlightCardProps) {
  const Component = as;
  const isLumen = variant === 'lumen';

  const resetLumenTilt = (target: HTMLElement) => {
    if (isLumen) {
      target.style.setProperty('--card-rx', '0deg');
      target.style.setProperty('--card-ry', '0deg');
      target.style.setProperty('--card-tx', '0px');
      target.style.setProperty('--card-ty', '0px');
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty('--card-mx', `${xPct.toFixed(1)}%`);
    event.currentTarget.style.setProperty('--card-my', `${yPct.toFixed(1)}%`);

    if (isLumen) {
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      event.currentTarget.style.setProperty('--card-rx', `${(-ny * 6.0).toFixed(2)}deg`);
      event.currentTarget.style.setProperty('--card-ry', `${(nx * 6.0).toFixed(2)}deg`);
      event.currentTarget.style.setProperty('--card-tx', `${(nx * 7.0).toFixed(2)}px`);
      event.currentTarget.style.setProperty('--card-ty', `${(ny * 7.0).toFixed(2)}px`);
    }
  };

  const handleMouseLeave = (event: MouseEvent<HTMLElement>) => {
    resetLumenTilt(event.currentTarget);
    onMouseLeave?.();
  };

  return (
    <Component
      data-cursor={isLumen ? 'card' : 'interactive'}
      data-active-card={active ? 'true' : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={(event: PointerEvent<HTMLElement>) =>
        resetLumenTilt(event.currentTarget)
      }
      onMouseEnter={onMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`${isLumen ? 'pbc-lumen-card' : 'pbc-spotlight-card'} ${className}`}
    >
      {isLumen ? <span aria-hidden="true" className="pbc-lumen-sheen" /> : null}
      {children}
    </Component>
  );
}

interface TiltMediaFrameProps {
  children: ReactNode;
  className?: string;
  showCorners?: boolean;
}

export function TiltMediaFrame({
  children,
  className = '',
  showCorners = true,
}: TiltMediaFrameProps) {
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    const tiltRx = (-ny * 5.6).toFixed(2);
    const tiltRy = (nx * 5.6).toFixed(2);
    const mx = (((event.clientX - rect.left) / rect.width) * 100).toFixed(1);
    const my = (((event.clientY - rect.top) / rect.height) * 100).toFixed(1);

    event.currentTarget.style.setProperty('--tilt-rx', `${tiltRx}deg`);
    event.currentTarget.style.setProperty('--tilt-ry', `${tiltRy}deg`);
    event.currentTarget.style.setProperty('--card-mx', `${mx}%`);
    event.currentTarget.style.setProperty('--card-my', `${my}%`);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--tilt-rx', '0deg');
    event.currentTarget.style.setProperty('--tilt-ry', '0deg');
  };

  return (
    <div
      data-cursor="media"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`pbc-tilt-frame group ${className}`}
    >
      {children}
      {showCorners ? (
        <>
          <span
            aria-hidden="true"
            className="pbc-viewfinder-corner pointer-events-none absolute top-2 left-2 z-20 h-3 w-3 border-t border-l border-accent"
          />
          <span
            aria-hidden="true"
            className="pbc-viewfinder-corner pointer-events-none absolute top-2 right-2 z-20 h-3 w-3 border-t border-r border-accent"
          />
          <span
            aria-hidden="true"
            className="pbc-viewfinder-corner pointer-events-none absolute bottom-2 left-2 z-20 h-3 w-3 border-b border-l border-accent"
          />
          <span
            aria-hidden="true"
            className="pbc-viewfinder-corner pointer-events-none absolute right-2 bottom-2 z-20 h-3 w-3 border-r border-b border-accent"
          />
        </>
      ) : null}
    </div>
  );
}
