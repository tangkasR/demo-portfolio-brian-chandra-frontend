import type { Metadata } from 'next';
import { MenusPage } from '@/modules/dashboard/menus/pages/MenusPage';

export const metadata: Metadata = {
  title: 'Pengaturan Menu Admin',
  description: 'Pengaturan nama, ikon, grup, dan urutan menu dinamis dasbor Brian Chandra.',
};

export default function DashboardMenusRoute() {
  return <MenusPage />;
}
