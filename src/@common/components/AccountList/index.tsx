'use client';

import { motion } from 'motion/react';
import { Mail, Plus, X } from 'lucide-react';
import { EAuthMethod, type TLastUser } from '@/@common/services/last-user.store';
import UserAvatar from '@/@common/components/UserAvatar';
import { cn } from '@/lib/utils';

interface AccountListProps {
  users: TLastUser[];
  onPick: (user: TLastUser) => void;
  onForget: (user: TLastUser) => void;
  onAddAnother: () => void;
  disabled?: boolean;
  /** Email actualmente en proceso de login (deshabilita su botón y muestra spinner). */
  pendingEmail?: string;
}

const GoogleGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

/**
 * Selector de cuenta cuando el dispositivo recuerda más de un usuario.
 * Muestra cada cuenta con avatar + nombre + correo, el método de auth (Google
 * o email) como pista visual y un botón "X" para olvidar la cuenta. El click
 * sobre la fila dispara `onPick` para reanudar el login.
 */
const AccountList = ({
  users,
  onPick,
  onForget,
  onAddAnother,
  disabled,
  pendingEmail,
}: AccountListProps) => {
  return (
    <motion.div
      key="account-list"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="flex flex-col gap-5"
    >
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
          Elige tu cuenta
        </p>
        <h2 className="mt-1 text-xl font-bold text-gray-900">
          ¿Con cuál continuamos?
        </h2>
      </div>

      <ul className="flex flex-col gap-2">
        {users.map((user) => {
          const isPending = pendingEmail === user.email;
          const isDisabled = disabled || isPending;
          return (
            <li key={user.email}>
              <div
                className={cn(
                  'group relative flex items-center gap-3 rounded-2xl border-2 border-gray-200 bg-white p-3 transition-all',
                  isDisabled ? 'opacity-60' : 'hover:border-[#27ae60]/60 hover:shadow-sm',
                )}
              >
                <button
                  type="button"
                  onClick={() => onPick(user)}
                  disabled={isDisabled}
                  className="flex flex-1 cursor-pointer items-center gap-3 text-left disabled:cursor-not-allowed"
                >
                  <div className="relative shrink-0">
                    <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="md" />
                    <span
                      className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-white shadow-sm"
                      aria-hidden
                    >
                      {user.authMethod === EAuthMethod.GOOGLE ? (
                        <GoogleGlyph />
                      ) : (
                        <Mail className="h-3 w-3 text-gray-700" strokeWidth={2.4} />
                      )}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-gray-900">{user.fullName}</p>
                    <p className="truncate text-xs text-gray-600">{user.email}</p>
                  </div>

                  {isPending && (
                    <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#27ae60] border-t-transparent" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onForget(user)}
                  disabled={isDisabled}
                  aria-label={`Olvidar la cuenta ${user.email}`}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed"
                >
                  <X className="h-4 w-4" strokeWidth={2.2} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onAddAnother}
        disabled={disabled}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:border-[#27ae60] hover:text-[#1d8348] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Plus className="h-4 w-4" strokeWidth={2.4} />
        Usar otra cuenta
      </button>
    </motion.div>
  );
};

export default AccountList;
