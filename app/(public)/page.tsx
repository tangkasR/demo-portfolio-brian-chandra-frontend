import type { Metadata } from 'next';
import { PublicHomePage } from '@/modules/public/home/pages/PublicHomePage';

export const metadata: Metadata = {
  title: 'Brian Chandra — Portofolio Fotografi Acara & Pernikahan',
  description:
    'Lookbook editorial fotografi acara dan pernikahan oleh Brian Chandra.',
};

export default function HomePage() {
  return <PublicHomePage />;
}
