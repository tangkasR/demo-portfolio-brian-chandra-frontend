import type { Metadata } from 'next';
import { ProfilePage } from '@/modules/dashboard/profile/pages/ProfilePage';

export const metadata: Metadata = {
  title: 'Profil Fotografer',
  description: 'Pengelolaan informasi personal dan foto profil Brian Chandra.',
};

export default function DashboardProfileRoute() {
  return <ProfilePage />;
}
