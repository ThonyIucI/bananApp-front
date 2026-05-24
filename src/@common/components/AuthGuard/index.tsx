'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/modules/auth/context/auth.context';
import { AUTH_ROUTES } from '@/@common/constants/routes';

interface AuthGuardProps {
  children: React.ReactNode;
}

/**
 * Bloquea cualquier render dentro del grupo (app) hasta confirmar que hay sesión.
 * Si la inicialización termina sin usuario autenticado redirige al login y no
 * pinta nada — evita que se vea el sidebar, los skeletons o los datos de una
 * vista cacheada cuando el usuario no debería verlos (cierre de sesión, vuelta
 * desde un OAuth fallido, etc).
 */
const AuthGuard = ({ children }: AuthGuardProps) => {
  const { isInitialized, isAuthenticated } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace(AUTH_ROUTES.LOGIN);
    }
  }, [isInitialized, isAuthenticated, router]);

  if (!isInitialized || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#27ae60] border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthGuard;
