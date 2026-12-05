export type CameraCanvasVariant =
  | 'profile'
  | 'services'
  | 'advantages'
  | 'gears'
  | 'workflows'
  | 'projects';

interface EditorialCameraCanvasProps {
  variant: CameraCanvasVariant;
}

export function EditorialCameraCanvas({ variant }: EditorialCameraCanvasProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Pencahayaan studio ambient halus yang bernapas adaptif Light & Dark */}
      <div className="mouse-parallax-deep pointer-events-none absolute inset-0">
        <div className="bg-aura-breathe absolute -top-36 -right-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,var(--pbc-primary-soft)_0%,transparent_72%)] opacity-85 dark:opacity-35" />
        <div className="bg-aura-breathe absolute -bottom-40 -left-24 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,var(--pbc-accent-soft)_0%,transparent_72%)] opacity-70 dark:opacity-25" />
      </div>

      {/* 1. PROFIL: Diafragma studio berputar halus di sudut kanan atas & skala fokal margin bawah */}
      {variant === 'profile' ? (
        <svg
          viewBox="0 0 1200 800"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="book-canvas-enter mouse-parallax-slow h-full w-full text-border-strong/55 dark:text-border-strong/45"
        >
          <g transform="translate(1060 150)">
            <g className="bg-slow-spin">
              <circle
                cx="0"
                cy="0"
                r="240"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="5 9"
              />
              <circle
                cx="0"
                cy="0"
                r="175"
                stroke="var(--pbc-accent)"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <circle
                cx="0"
                cy="0"
                r="110"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <line
                x1="-150"
                y1="-80"
                x2="130"
                y2="-115"
                stroke="var(--pbc-accent)"
                strokeOpacity="0.35"
                strokeWidth="0.9"
              />
              <line
                x1="120"
                y1="-125"
                x2="145"
                y2="110"
                stroke="currentColor"
                strokeOpacity="0.5"
                strokeWidth="0.9"
              />
              <line
                x1="150"
                y1="90"
                x2="-110"
                y2="145"
                stroke="currentColor"
                strokeOpacity="0.5"
                strokeWidth="0.9"
              />
              <line
                x1="-100"
                y1="155"
                x2="-145"
                y2="-75"
                stroke="var(--pbc-accent)"
                strokeOpacity="0.35"
                strokeWidth="0.9"
              />
            </g>
          </g>

          <g stroke="currentColor" strokeWidth="1" strokeOpacity="0.65">
            <line x1="36" y1="744" x2="224" y2="744" />
            <line x1="60" y1="737" x2="60" y2="751" />
            <line x1="100" y1="740" x2="100" y2="748" />
            <line
              x1="140"
              y1="734"
              x2="140"
              y2="754"
              stroke="var(--pbc-accent)"
              strokeOpacity="0.7"
            />
            <line x1="180" y1="740" x2="180" y2="748" />
            <line x1="212" y1="737" x2="212" y2="751" />
          </g>
        </svg>
      ) : null}

      {/* 2. LAYANAN: Lingkar bokeh f/1.2 mengambang lembut & kurva prisma tepi */}
      {variant === 'services' ? (
        <svg
          viewBox="0 0 1200 800"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="book-canvas-enter mouse-parallax-slow h-full w-full text-border-strong/55 dark:text-border-strong/45"
        >
          <g className="bg-bokeh-float">
            <circle
              cx="1090"
              cy="155"
              r="118"
              stroke="var(--pbc-accent)"
              strokeOpacity="0.42"
              strokeWidth="1.2"
            />
            <circle
              cx="1135"
              cy="245"
              r="62"
              stroke="var(--pbc-primary)"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
            <circle
              cx="1010"
              cy="92"
              r="34"
              fill="var(--pbc-accent)"
              fillOpacity="0.06"
              stroke="var(--pbc-accent)"
              strokeOpacity="0.32"
              strokeWidth="0.9"
            />
          </g>

          <g className="bg-bokeh-float-alt">
            <circle
              cx="74"
              cy="690"
              r="96"
              stroke="currentColor"
              strokeOpacity="0.6"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
            <circle
              cx="132"
              cy="742"
              r="42"
              fill="var(--pbc-primary)"
              fillOpacity="0.05"
              stroke="var(--pbc-primary)"
              strokeOpacity="0.25"
              strokeWidth="0.9"
            />
          </g>

          <path
            d="M 880 795 Q 1060 720 1210 560"
            stroke="var(--pbc-accent)"
            strokeOpacity="0.32"
            strokeWidth="1"
          />
          <path
            d="M 940 805 Q 1090 740 1215 615"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
        </svg>
      ) : null}

      {/* 3. KEUNGGULAN: Crop-mark registrasi sudut, fokus AF berdenyut & lengkung telefoto */}
      {variant === 'advantages' ? (
        <svg
          viewBox="0 0 1200 800"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="book-canvas-enter mouse-parallax-slow h-full w-full text-border-strong/55 dark:text-border-strong/45"
        >
          <g stroke="var(--pbc-accent)" strokeOpacity="0.55" strokeWidth="1.2">
            <path d="M 32 104 V 74 H 62" />
            <path d="M 1138 74 H 1168 V 104" />
            <path d="M 32 696 V 726 H 62" />
            <path d="M 1138 726 H 1168 V 696" />
          </g>

          {/* Indikator AF focus lock berdenyut halus di ruang kosong kanan atas */}
          <g transform="translate(1075 135)">
            <g className="bg-focus-pulse">
              <circle
                cx="0"
                cy="0"
                r="46"
                stroke="currentColor"
                strokeOpacity="0.65"
                strokeWidth="1"
              />
              <path
                d="M -22 -12 V -22 H -12 M 12 -22 H 22 V -12 M 22 12 V 22 H 12 M -12 22 H -22 V 12"
                stroke="var(--pbc-accent)"
                strokeWidth="1.4"
              />
              <polygon
                points="0,-7 7,0 0,7 -7,0"
                fill="var(--pbc-accent)"
                fillOpacity="0.45"
              />
            </g>
          </g>

          <circle
            cx="36"
            cy="730"
            r="165"
            stroke="var(--pbc-primary)"
            strokeOpacity="0.2"
            strokeWidth="1"
            strokeDasharray="3 8"
          />
        </svg>
      ) : null}

      {/* 4. PERANGKAT: Cincin f-stop Leica berputar di kiri bawah & bar exposure tepi kanan */}
      {variant === 'gears' ? (
        <svg
          viewBox="0 0 1200 800"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="book-canvas-enter mouse-parallax-slow h-full w-full text-border-strong/55 dark:text-border-strong/45"
        >
          <g transform="translate(95 690)">
            <g className="bg-slow-spin">
              <circle
                cx="0"
                cy="0"
                r="220"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="6 10"
              />
              <circle
                cx="0"
                cy="0"
                r="160"
                stroke="var(--pbc-accent)"
                strokeOpacity="0.4"
                strokeWidth="1"
              />
              <circle
                cx="0"
                cy="0"
                r="105"
                stroke="var(--pbc-primary)"
                strokeOpacity="0.28"
                strokeWidth="0.9"
              />
              <line
                x1="0"
                y1="-220"
                x2="0"
                y2="-198"
                stroke="var(--pbc-accent)"
                strokeWidth="1.5"
              />
              <line
                x1="220"
                y1="0"
                x2="198"
                y2="0"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <line
                x1="0"
                y1="220"
                x2="0"
                y2="198"
                stroke="var(--pbc-accent)"
                strokeWidth="1.5"
              />
              <line
                x1="-220"
                y1="0"
                x2="-198"
                y2="0"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </g>
          </g>

          <g stroke="currentColor" strokeWidth="1" strokeOpacity="0.6">
            <line x1="1172" y1="180" x2="1172" y2="620" />
            <line x1="1164" y1="220" x2="1178" y2="220" />
            <line x1="1167" y1="300" x2="1177" y2="300" />
            <line
              x1="1160"
              y1="400"
              x2="1182"
              y2="400"
              stroke="var(--pbc-accent)"
              strokeOpacity="0.7"
            />
            <line x1="1167" y1="500" x2="1177" y2="500" />
            <line x1="1164" y1="580" x2="1178" y2="580" />
          </g>
        </svg>
      ) : null}

      {/* 5. ALUR KERJA: Jalur cahaya kurasi mengalir pelan di margin kiri & kanan luar */}
      {variant === 'workflows' ? (
        <svg
          viewBox="0 0 1200 800"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="book-canvas-enter mouse-parallax-slow h-full w-full text-border-strong/55 dark:text-border-strong/45"
        >
          <path
            d="M 52 70 C 110 240 20 420 76 620 L 62 760"
            stroke="var(--pbc-accent)"
            strokeOpacity="0.45"
            strokeWidth="1.1"
            strokeDasharray="8 12"
            className="bg-flow-dash"
          />
          <path
            d="M 1148 60 C 1090 230 1180 430 1126 620 L 1140 760"
            stroke="var(--pbc-primary)"
            strokeOpacity="0.32"
            strokeWidth="1.1"
            strokeDasharray="8 12"
            className="bg-flow-dash"
          />
          <circle
            cx="52"
            cy="70"
            r="4"
            fill="var(--pbc-accent)"
            fillOpacity="0.55"
          />
          <circle
            cx="1148"
            cy="60"
            r="4"
            fill="var(--pbc-primary)"
            fillOpacity="0.45"
          />
        </svg>
      ) : null}

      {/* 6. PROYEK / DETAIL / GALERI: Jalur sprocket film 35mm bergerak halus & bokeh sudut */}
      {variant === 'projects' ? (
        <svg
          viewBox="0 0 1200 800"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="book-canvas-enter mouse-parallax-slow h-full w-full text-border-strong/55 dark:text-border-strong/45"
        >
          <line
            x1="40"
            y1="0"
            x2="40"
            y2="800"
            stroke="currentColor"
            strokeOpacity="0.3"
            strokeWidth="0.9"
          />
          <g className="bg-film-advance" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1">
            <rect x="20" y="30" width="10" height="16" rx="1.5" />
            <rect x="20" y="100" width="10" height="16" rx="1.5" />
            <rect x="20" y="170" width="10" height="16" rx="1.5" />
            <rect x="20" y="240" width="10" height="16" rx="1.5" />
            <rect x="20" y="310" width="10" height="16" rx="1.5" />
            <rect x="20" y="380" width="10" height="16" rx="1.5" />
            <rect x="20" y="450" width="10" height="16" rx="1.5" />
            <rect x="20" y="520" width="10" height="16" rx="1.5" />
            <rect x="20" y="590" width="10" height="16" rx="1.5" />
            <rect x="20" y="660" width="10" height="16" rx="1.5" />
            <rect x="20" y="730" width="10" height="16" rx="1.5" />
            <rect x="20" y="800" width="10" height="16" rx="1.5" />
          </g>

          <g className="bg-bokeh-float">
            <circle
              cx="1145"
              cy="120"
              r="110"
              stroke="var(--pbc-accent)"
              strokeOpacity="0.34"
              strokeWidth="1"
            />
            <circle
              cx="1090"
              cy="690"
              r="72"
              stroke="var(--pbc-primary)"
              strokeOpacity="0.24"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
          </g>
        </svg>
      ) : null}

    </div>
  );
}
