import type { Metadata } from 'next';
import { GearsPage } from '@/modules/dashboard/gears/pages/GearsPage';

export const metadata: Metadata = {
  title: 'Perangkat',
  description: 'Pengelolaan perangkat fotografi dan foto alat studio Brian Chandra.',
};

export default function DashboardGearsRoute() {
  return <GearsPage />;
}
