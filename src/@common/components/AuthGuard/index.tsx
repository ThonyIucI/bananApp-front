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
 *
 * Distingue tres estados explícitos para no engañar al usuario:
 * - Inicializando (`!isInitialized`): se muestra un spinner — el contexto aún
 *   está rehidratando el token desde localStorage o validando con el backend.
 * - Inicializado sin sesión: redirige al login y no pinta nada (evita un
 *   spinner perpetuo o, peor aún, dejar ver el layout protegido al estilo
 *   "flash of authenticated content").
 * - Inicializado con sesión: renderiza los hijos.
 */
const AuthGuard = ({ children }: AuthGuardProps) => {
  const { isInitialized, isAuthenticated } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace(AUTH_ROUTES.LOGIN);
    }
  }, [isInitialized, isAuthenticated, router]);

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#27ae60] border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
};

export default AuthGuard;
