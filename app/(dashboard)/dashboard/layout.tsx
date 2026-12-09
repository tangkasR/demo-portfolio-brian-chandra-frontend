import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminSessionProvider } from '@/components/AdminSessionProvider';
import { DashboardShell } from '@/components/DashboardShell';
import { isApiError } from '@/lib/api-client';
import {
  ADMIN_TOKEN_COOKIE,
  verifyAdminSession,
  type AdminSession,
} from '@/lib/auth';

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

  let session: AdminSession | null = null;
  let failureReason: 'expired' | 'unavailable' = 'unavailable';

  try {
    session = await verifyAdminSession({ token });
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      failureReason = 'expired';
    }
  }

  if (!session) {
    redirect(`/pbc-login?reason=${failureReason}`);
  }

  return (
    <AdminSessionProvider initialSession={session}>
      <DashboardShell>{children}</DashboardShell>
    </AdminSessionProvider>
  );
}
