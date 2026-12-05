import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/DashboardShell';
import { isApiError } from '@/lib/api-client';
import { ADMIN_TOKEN_COOKIE, verifyAdminSession, type AdminUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_TOKEN_COOKIE)?.value;

  if (!token) {
    redirect('/pbc-login');
  }

  let admin: AdminUser | null = null;
  let failureReason: 'expired' | 'unavailable' = 'unavailable';

  try {
    admin = await verifyAdminSession({ token });
  } catch (error) {
    if (isApiError(error) && (error.status === 401 || error.status === 403)) {
      failureReason = 'expired';
    }
  }

  if (!admin) {
    redirect(`/pbc-login?reason=${failureReason}`);
  }

  return <DashboardShell admin={admin}>{children}</DashboardShell>;
}
