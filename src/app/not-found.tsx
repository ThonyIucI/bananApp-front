'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { MapPinOff, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { useAuthContext } from '@/modules/auth/context/auth.context';
import { AUTH_ROUTES } from '@/@common/constants/routes';
import { getHomeRoute } from '@/modules/auth/utils/route.utils';

const NotFoundPage = () => {
  const { user, isAuthenticated, isInitialized } = useAuthContext();

  useEffect(() => {
    toast.error('La página no fue encontrada');
  }, []);

  const fallbackHref = isInitialized && isAuthenticated && user
    ? getHomeRoute(user)
    : AUTH_ROUTES.LOGIN;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="mx-auto flex w-full max-w-md flex-col items-center gap-6 rounded-3xl border-2 border-gray-200 bg-white p-8 text-center shadow-sm"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <MapPinOff className="h-8 w-8" strokeWidth={2} />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">Esta página no existe</h1>
          <p className="text-sm text-gray-700">
            La dirección a la que intentaste acceder no está disponible o fue movida.
          </p>
        </div>

        <Link
          href={fallbackHref}
          prefetch
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#27ae60] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#219a52] focus:outline-none focus:ring-2 focus:ring-[#27ae60] focus:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.2} />
          Volver al inicio
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
