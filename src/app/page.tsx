'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/modules/auth/context/auth.context';
import { AUTH_ROUTES } from '@/@common/constants/routes';
import { getHomeRoute } from '@/modules/auth/utils/route.utils';

export default function RootPage() {
  const { isAuthenticated, isInitialized, user } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!isInitialized) return;
    if (isAuthenticated && user) {
      router.replace(getHomeRoute(user));
    } else {
      router.replace(AUTH_ROUTES.LOGIN);
    }
  }, [isInitialized, isAuthenticated, user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#27ae60] border-t-transparent" />
    </div>
  );
}
