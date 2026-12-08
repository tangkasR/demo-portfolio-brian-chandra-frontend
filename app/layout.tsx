import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Newsreader, Plus_Jakarta_Sans } from 'next/font/google';
import { QueryProvider } from '@/lib/query-provider';
import { resolveSiteUrl } from '@/lib/site-url';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const THEME_INIT_SCRIPT = `(function(){var r=document.documentElement;var p='/';try{p=window.location.pathname||'/';}catch(e){}var a=p==='/pbc-login'||p.indexOf('/dashboard')===0;r.dataset.themeScope=a?'admin':'public';if(a){var s=null;try{s=localStorage.getItem('pbc_theme_admin');}catch(e){}if(s==='dark'){r.classList.add('dark');}else{r.classList.remove('dark');}}else{r.classList.add('dark');try{localStorage.removeItem('pbc_theme_public');}catch(e){}}})();`;

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: {
    default: 'Brian Chandra Photography — Fotografi Acara & Pernikahan',
    template: '%s | Brian Chandra Photography',
  },
  description:
    'Portofolio resmi Brian Chandra Photography — layanan dokumentasi acara, pernikahan, dan kurasi galeri visual editorial profesional.',
  applicationName: 'Brian Chandra Photography',
  authors: [{ name: 'Brian Chandra' }],
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    shortcut: '/icon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Brian Chandra Photography',
    title: 'Brian Chandra Photography — Fotografi Acara & Pernikahan',
    description:
      'Portofolio resmi Brian Chandra Photography — layanan dokumentasi acara, pernikahan, dan kurasi galeri visual editorial profesional.',
    images: [
      {
        url: '/images/opening-cover.webp',
        width: 1200,
        height: 630,
        alt: 'Brian Chandra Photography — Portofolio Fotografi Acara & Pernikahan',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${newsreader.variable} ${plusJakartaSans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
