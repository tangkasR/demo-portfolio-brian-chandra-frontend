import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isApiError } from '@/lib/api-client';
import { ADMIN_TOKEN_COOKIE, verifyAdminSession } from '@/lib/auth';
import {
  LoginForm,
  type LoginNoticeReason,
} from '@/modules/dashboard/auth/components/LoginForm';

export const metadata: Metadata = {
  title: 'Masuk Admin',
  description: 'Halaman masuk pengelola studio Brian Chandra.',
};

interface LoginPageProps {
  searchParams: Promise<{ reason?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawReason = params.reason;

  let initialReason: LoginNoticeReason =
    rawReason === 'expired'
      ? 'expired'
      : rawReason === 'unavailable'
        ? 'unavailable'
        : null;

  if (initialReason !== 'expired') {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_TOKEN_COOKIE)?.value;

    if (token) {
      let hasValidSession = false;
      try {
        await verifyAdminSession({ token });
        hasValidSession = true;
      } catch (error) {
        if (isApiError(error) && error.status === 401) {
          initialReason = 'expired';
        } else {
          initialReason = 'unavailable';
        }
      }

      if (hasValidSession) {
        redirect('/dashboard');
      }
    }
  }

  return <LoginForm initialReason={initialReason} />;
}
