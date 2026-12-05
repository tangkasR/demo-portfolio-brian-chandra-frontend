import type { Metadata } from 'next';
import { AdvantagesPage } from '@/modules/dashboard/advantages/pages/AdvantagesPage';

export const metadata: Metadata = {
  title: 'Keunggulan',
  description: 'Pengelolaan poin keunggulan studio Brian Chandra.',
};

export default function DashboardAdvantagesRoute() {
  return <AdvantagesPage />;
}
