'use client';

import { motion } from 'motion/react';
import type { TLastUser } from '@/@common/services/last-user.store';
import UserAvatar from '@/@common/components/UserAvatar';

interface ReturningUserCardProps {
  user: TLastUser;
  /** CTA principal — típicamente un GoogleAuthButton o un formulario de contraseña. */
  continueSlot: React.ReactNode;
  /** Acción del enlace inferior. Sin handler, no se renderiza. */
  onUseAnother?: () => void;
  /** Etiqueta del enlace inferior. Por defecto: "Usar otra cuenta". */
  useAnotherLabel?: string;
  disabled?: boolean;
}

/**
 * Hero del login para una cuenta conocida: avatar grande + nombre + correo
 * y un slot configurable para el CTA (Google o password). El enlace inferior
 * delega al consumidor para decidir si lleva al picker, al listado o al
 * formulario completo según cuántas cuentas haya en el dispositivo.
 */
const ReturningUserCard = ({
  user,
  continueSlot,
  onUseAnother,
  useAnotherLabel = 'Usar otra cuenta',
  disabled,
}: ReturningUserCardProps) => {
  return (
    <motion.div
      key="returning-user-card"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="flex flex-col items-center gap-6"
    >
      <div className="flex flex-col items-center gap-3">
        <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="lg" />

        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
            Bienvenido de vuelta
          </p>
          <h2 className="mt-1 text-xl font-bold text-gray-900">{user.fullName}</h2>
          <p className="mt-0.5 text-sm text-gray-600">{user.email}</p>
        </div>
      </div>

      <div className="w-full">{continueSlot}</div>

      {onUseAnother && (
        <button
          type="button"
          onClick={onUseAnother}
          disabled={disabled}
          className="cursor-pointer text-sm font-semibold text-gray-700 underline-offset-4 hover:text-[#1d8348] hover:underline disabled:opacity-60"
        >
          {useAnotherLabel}
        </button>
      )}
    </motion.div>
  );
};

export default ReturningUserCard;
