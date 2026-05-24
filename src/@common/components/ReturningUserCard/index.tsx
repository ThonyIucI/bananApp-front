'use client';

import { motion } from 'motion/react';
import type { TLastUser } from '@/@common/services/last-user.store';

interface ReturningUserCardProps {
  user: TLastUser;
  /** Render the "continue" CTA — typically a GoogleAuthButton or password form. */
  continueSlot: React.ReactNode;
  onUseAnother: () => void;
  disabled?: boolean;
}

const initialsOf = (fullName: string): string =>
  fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';

/**
 * Hero on the login screen that greets a returning user by name and
 * surfaces a single action to continue. Hides the email form entirely
 * unless the user explicitly chooses "Usar otra cuenta".
 */
const ReturningUserCard = ({
  user,
  continueSlot,
  onUseAnother,
  disabled,
}: ReturningUserCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="flex flex-col items-center gap-6"
    >
      <div className="flex flex-col items-center gap-3">
        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatarUrl}
            alt={user.fullName}
            className="h-20 w-20 rounded-full border-2 border-gray-200 object-cover shadow-sm"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#27ae60] text-2xl font-bold text-white shadow-sm">
            {initialsOf(user.fullName)}
          </div>
        )}

        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
            Bienvenido de vuelta
          </p>
          <h2 className="mt-1 text-xl font-bold text-gray-900">{user.fullName}</h2>
          <p className="mt-0.5 text-sm text-gray-600">{user.email}</p>
        </div>
      </div>

      <div className="w-full">{continueSlot}</div>

      <button
        type="button"
        onClick={onUseAnother}
        disabled={disabled}
        className="cursor-pointer text-sm font-semibold text-gray-700 underline-offset-4 hover:text-[#1d8348] hover:underline disabled:opacity-60"
      >
        Usar otra cuenta
      </button>
    </motion.div>
  );
};

export default ReturningUserCard;
