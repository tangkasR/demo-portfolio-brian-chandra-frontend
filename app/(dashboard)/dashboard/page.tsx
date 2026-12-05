import type { Metadata } from 'next';
import { DashboardOverviewClient } from '@/modules/dashboard/overview/pages/DashboardOverviewClient';

export const metadata: Metadata = {
  title: 'Dasbor Studio',
  description: 'Ringkasan konten dan tautan klien portofolio Brian Chandra.',
};

export default function DashboardOverviewPage() {
  return <DashboardOverviewClient />;
}
