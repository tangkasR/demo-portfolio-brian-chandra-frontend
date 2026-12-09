export interface BrandLogoProps {
  variant?: 'full' | 'compact';
  tone?: 'adaptive' | 'on-dark';
  size?: 'sm' | 'md';
  title?: string;
  subtitle?: string | null;
  wrapText?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'full',
  tone = 'adaptive',
  size = 'md',
  title = 'Brian Chandra',
  subtitle = null,
  wrapText = false,
  className = '',
}: BrandLogoProps) {
  const normalizedSubtitle = subtitle?.trim() || null;
  const isDarkSurface = tone === 'on-dark';

  const markSizeCls =
    size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const titleSizeCls =
    size === 'sm' ? 'text-base sm:text-lg' : 'text-xl';

  const bgFillCls = isDarkSurface ? 'fill-[#1d4ed8]' : 'fill-primary';
  const frameStrokeCls = isDarkSurface
    ? 'stroke-[#f8fafc]/25'
    : 'stroke-primary-foreground/20';
  const lineStrokeCls = isDarkSurface
    ? 'stroke-[#f8fafc]/90'
    : 'stroke-primary-foreground/90';
  const accentFillCls = isDarkSurface ? 'fill-[#d4b483]' : 'fill-accent';

  const titleColorCls = isDarkSurface ? 'text-[#f8fafc]' : 'text-ink';
  const subtitleColorCls = isDarkSurface
    ? 'text-[#e2c799]'
    : 'text-ink-muted';

  const mark = (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={`${markSizeCls} shrink-0`}
    >
      <rect x="2" y="2" width="36" height="36" rx="10" className={bgFillCls} />
      <rect
        x="3"
        y="3"
        width="34"
        height="34"
        rx="9"
        strokeWidth="1"
        className={frameStrokeCls}
      />

      {/* Bingkai bidik viewfinder empat sudut */}
      <path
        d="M9.5 14.5V11a1.5 1.5 0 0 1 1.5-1.5h3.5M25.5 9.5H29a1.5 1.5 0 0 1 1.5 1.5v3.5M30.5 25.5V29a1.5 1.5 0 0 1-1.5 1.5h-3.5M14.5 30.5H11a1.5 1.5 0 0 1-1.5-1.5v-3.5"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={lineStrokeCls}
      />

      {/* Cincin optik lensa & aksen monogram geometris BC */}
      <circle
        cx="20"
        cy="20"
        r="7.25"
        strokeWidth="1.75"
        className={lineStrokeCls}
      />
      <path
        d="M17 16.5v7M17 16.5h2.4a1.65 1.65 0 0 1 0 3.3H17m0 0h2.7a1.85 1.85 0 0 1 0 3.7H17"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={lineStrokeCls}
      />

      {/* Titik fokus Warm Champagne */}
      <circle cx="28.5" cy="11.5" r="2" className={accentFillCls} />
    </svg>
  );

  if (variant === 'compact') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center ${className}`}
      >
        {mark}
        <span className="sr-only">
          {normalizedSubtitle ? `${title} ${normalizedSubtitle}` : title}
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex min-w-0 max-w-full gap-2.5 ${
        wrapText ? 'items-start' : 'items-center'
      } ${className}`}
    >
      {mark}
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span
          className={`font-serif ${titleSizeCls} font-medium tracking-tight ${titleColorCls} ${
            wrapText
              ? 'whitespace-normal break-words leading-tight'
              : 'truncate leading-none'
          }`}
        >
          {title}
        </span>
        {normalizedSubtitle ? (
          <span
            className={`mt-1 text-[11px] font-medium ${subtitleColorCls} ${
              wrapText
                ? 'whitespace-normal break-words leading-snug tracking-[0.06em]'
                : 'truncate leading-none tracking-[0.14em]'
            }`}
          >
            {normalizedSubtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
