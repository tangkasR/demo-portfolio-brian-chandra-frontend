'use client';

import type { PointerEvent, ReactNode } from 'react';

interface SpotlightCardProps {
  as?: 'div' | 'li' | 'article';
  children: ReactNode;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function SpotlightCard({
  as = 'div',
  children,
  className = '',
  onMouseEnter,
  onMouseLeave,
}: SpotlightCardProps) {
  const Component = as;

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
  };

  return (
    <Component
      data-cursor="interactive"
      onPointerMove={handlePointerMove}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`pbc-spotlight-card ${className}`}
    >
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
