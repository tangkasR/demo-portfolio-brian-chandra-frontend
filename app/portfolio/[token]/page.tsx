import type { Metadata } from 'next';
import { SharedPortfolioPage } from '@/modules/public/share/pages/SharedPortfolioPage';

export const metadata: Metadata = {
  title: 'Portofolio Klien',
  description:
    'Tampilan kurasi proyek fotografi acara dan pernikahan pribadi Brian Chandra.',
  robots: {
    index: false,
    follow: false,
  },
};

interface SharePortfolioRouteProps {
  params: Promise<{ token: string }>;
}

export default async function SharePortfolioRoute({
  params,
}: SharePortfolioRouteProps) {
  const { token } = await params;
  return <SharedPortfolioPage key={token} token={token} />;
}
