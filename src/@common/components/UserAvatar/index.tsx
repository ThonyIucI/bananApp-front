'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const SIZE_CLASSES = {
  sm: 'size-10 text-sm',
  md: 'size-12 text-base',
  lg: 'size-20 text-2xl',
} as const;

type TUserAvatarSize = keyof typeof SIZE_CLASSES;

interface UserAvatarProps {
  fullName: string;
  avatarUrl?: string | null;
  size?: TUserAvatarSize;
  className?: string;
}

const initialsOf = (fullName: string): string =>
  fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';

/**
 * Wrapper sobre el `Avatar` de shadcn que aplica el branding GaIA: tamaño
 * estandarizado (sm/md/lg) y fallback con iniciales sobre verde institucional
 * cuando no hay foto. Centraliza el render para mantener consistencia entre
 * el hero del login, el listado de cuentas y el sidebar.
 */
const UserAvatar = ({ fullName, avatarUrl, size = 'md', className }: UserAvatarProps) => (
  <Avatar className={cn(SIZE_CLASSES[size], className)}>
    {avatarUrl && (
      <AvatarImage src={avatarUrl} alt={fullName} referrerPolicy="no-referrer" />
    )}
    <AvatarFallback className="bg-[#27ae60] font-bold text-white">
      {initialsOf(fullName)}
    </AvatarFallback>
  </Avatar>
);

export default UserAvatar;
