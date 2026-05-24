'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MapPinned, Sparkles, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuthContext } from '@/modules/auth/context/auth.context';
import { GAIA_ROUTES, PLOT_ROUTES, SETTINGS_ROUTES } from '@/@common/constants/routes';
import { ERole } from '@/@common/constants/roles';
import { getHomeRoute } from '@/modules/auth/utils/route.utils';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface NavEntry {
  key: string;
  href: string;
  label: string;
  icon: typeof Home;
  roles: ERole[];
}

const NAV_ALL_ROLES: ERole[] = [
  ERole.SUPERADMIN,
  ERole.ADMIN,
  ERole.MEMBER,
  ERole.BAGGER,
  ERole.HARVEST_CHIEF,
  ERole.CALIBRATOR,
  ERole.INDEPENDENT_FARMER,
];

/**
 * Bottom navigation bar shown only on mobile (`< md`).
 * Coexists with the hamburger drawer (which keeps logout and full menu).
 * Surfaces the 4 most-used destinations as always-visible shortcuts.
 */
const BottomNav = () => {
  const pathname = usePathname();
  const { user, isInitialized } = useAuthContext();

  if (!isInitialized || !user) {
    return (
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t-2 border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Cargando navegación"
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <Skeleton className="h-6 w-6 rounded-md" />
            <Skeleton className="h-2 w-12" />
          </div>
        ))}
      </nav>
    );
  }

  const homeRoute = getHomeRoute(user);
  const entries: NavEntry[] = [
    { key: 'home', href: homeRoute, label: 'Inicio', icon: Home, roles: NAV_ALL_ROLES },
    { key: 'plots', href: PLOT_ROUTES.LIST, label: 'Parcelas', icon: MapPinned, roles: NAV_ALL_ROLES },
    { key: 'gaia', href: GAIA_ROUTES.CHAT, label: 'GaIA', icon: Sparkles, roles: NAV_ALL_ROLES },
    { key: 'settings', href: SETTINGS_ROUTES.ROOT, label: 'Ajustes', icon: Settings, roles: NAV_ALL_ROLES },
  ];

  const userRolesAll = [
    ...(user.userRoles ?? []),
    ...(user.cooperatives?.flatMap((c) => c.roles) ?? []),
  ];

  const visible = entries.filter((entry) =>
    user.isSuperadmin || entry.roles.some((r) => userRolesAll.includes(r)),
  );

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t-2 border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.04)] md:hidden"
      aria-label="Navegación principal"
    >
      {visible.map((entry) => {
        const active = entry.key === 'home'
          ? pathname === homeRoute
          : pathname === entry.href || pathname.startsWith(`${entry.href}/`);
        const Icon = entry.icon;

        return (
          <Link
            key={entry.key}
            href={entry.href}
            prefetch
            className={cn(
              'relative flex flex-col items-center justify-center gap-1 py-2 text-xs font-semibold transition-colors',
              active ? 'text-[#1d8348]' : 'text-gray-600 hover:text-gray-900',
            )}
            aria-current={active ? 'page' : undefined}
          >
            {active && (
              <motion.span
                layoutId="bottom-nav-indicator"
                className="absolute inset-x-4 top-0 h-1 rounded-b-full bg-[#27ae60]"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <Icon className="h-6 w-6" strokeWidth={2} aria-hidden />
            <span>{entry.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default BottomNav;
