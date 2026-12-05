import type { Metadata } from 'next';
import { ServicesPage } from '@/modules/dashboard/services/pages/ServicesPage';

export const metadata: Metadata = {
  title: 'Layanan',
  description: 'Pengelolaan layanan fotografi studio Brian Chandra.',
};

export default function DashboardServicesRoute() {
  return <ServicesPage />;
}
