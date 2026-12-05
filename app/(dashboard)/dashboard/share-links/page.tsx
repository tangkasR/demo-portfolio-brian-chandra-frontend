import type { Metadata } from 'next';
import { ShareLinksPage } from '@/modules/dashboard/share-links/pages/ShareLinksPage';

export const metadata: Metadata = {
  title: 'Tautan Klien & Log IP',
  description: 'Generator tautan portofolio klien dan kontrol akses IP.',
};

export default function DashboardShareLinksRoute() {
  return <ShareLinksPage />;
}
