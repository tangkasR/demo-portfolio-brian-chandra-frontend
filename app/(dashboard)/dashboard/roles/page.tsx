import type { Metadata } from 'next';
import { RolesPage } from '@/modules/dashboard/roles/pages/RolesPage';

export const metadata: Metadata = {
  title: 'Peran & Izin',
  description: 'Pengelolaan peran dan matriks izin RBAC studio Brian Chandra.',
};

export default function DashboardRolesRoute() {
  return <RolesPage />;
}
