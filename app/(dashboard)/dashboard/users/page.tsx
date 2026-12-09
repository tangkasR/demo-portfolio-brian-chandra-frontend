import type { Metadata } from 'next';
import { UsersPage } from '@/modules/dashboard/users/pages/UsersPage';

export const metadata: Metadata = {
  title: 'Pengguna Admin',
  description: 'Pengelolaan akun admin dan penetapan peran RBAC studio Brian Chandra.',
};

export default function DashboardUsersRoute() {
  return <UsersPage />;
}
