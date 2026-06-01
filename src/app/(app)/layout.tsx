'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuthContext } from '@/modules/auth/context/auth.context';
import { useConfirmModal } from '@/@common/hooks/useConfirmModal';
import { ACTIVITY_ROUTES, AUTH_ROUTES, BUNDLING_ROUTES, COOPERATIVE_ROUTES, GAIA_ROUTES, PLOT_ROUTES, SECTOR_ROUTES, SETTINGS_ROUTES, USER_ROUTES } from '@/@common/constants/routes';
import { ERole } from '@/@common/constants/roles';
import { SessionExpiredModal } from '@/modules/auth/components/SessionExpiredModal';
import { OfflineIndicator } from '@/@common/components/OfflineIndicator';
import { PwaInstallBanner } from '@/@common/components/PwaInstallBanner';
import SidebarSkeleton from '@/@common/components/SidebarSkeleton';
import BottomNav from '@/@common/components/BottomNav';
import AuthGuard from '@/@common/components/AuthGuard';
import { SmoothScroll } from '@/@common/components/SmoothScroll';

interface NavItem {
  href: string;
  label: string;
  roles: ERole[];
  iconPath: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: '/dashboard',
    label: 'Inicio',
    roles: [ERole.SUPERADMIN, ERole.ADMIN, ERole.MEMBER, ERole.BAGGER, ERole.HARVEST_CHIEF, ERole.CALIBRATOR],
    iconPath: 'm2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
  },
  {
    href: USER_ROUTES.LIST,
    label: 'Usuarios',
    roles: [ERole.SUPERADMIN],
    iconPath: 'M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z',
  },
  {
    href: BUNDLING_ROUTES.LIST,
    label: 'Enfundado',
    roles: [ERole.SUPERADMIN, ERole.ADMIN, ERole.MEMBER, ERole.BAGGER, ERole.HARVEST_CHIEF, ERole.CALIBRATOR],
    iconPath: 'M20.25 7.5l-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z',
  },
  {
    href: ACTIVITY_ROUTES.LIST,
    label: 'Actividades',
    roles: [ERole.SUPERADMIN, ERole.ADMIN, ERole.MEMBER, ERole.BAGGER, ERole.HARVEST_CHIEF, ERole.CALIBRATOR, ERole.INDEPENDENT_FARMER],
    iconPath: 'M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2Z',
  },
  {
    href: COOPERATIVE_ROUTES.LIST,
    label: 'Cooperativas',
    roles: [ERole.SUPERADMIN],
    iconPath: 'M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21',
  },
  {
    href: SECTOR_ROUTES.LIST,
    label: 'Sectores',
    roles: [ERole.SUPERADMIN, ERole.ADMIN],
    iconPath: 'M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z',
  },
  {
    href: PLOT_ROUTES.LIST,
    label: 'Parcelas',
    roles: [ERole.SUPERADMIN, ERole.ADMIN, ERole.MEMBER, ERole.INDEPENDENT_FARMER],
    iconPath: 'M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z',
  },
  {
    href: '/calendario',
    label: 'Calendario de cintas',
    roles: [ERole.SUPERADMIN, ERole.ADMIN, ERole.MEMBER, ERole.BAGGER, ERole.HARVEST_CHIEF, ERole.CALIBRATOR],
    iconPath: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5',
  },
  {
    href: GAIA_ROUTES.CHAT,
    label: 'GaIA',
    roles: [ERole.SUPERADMIN, ERole.ADMIN, ERole.MEMBER, ERole.BAGGER, ERole.HARVEST_CHIEF, ERole.CALIBRATOR, ERole.INDEPENDENT_FARMER],
    iconPath: 'M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z',
  },
  {
    href: SETTINGS_ROUTES.ROOT,
    label: 'Configuración',
    roles: [ERole.SUPERADMIN, ERole.ADMIN, ERole.MEMBER, ERole.BAGGER, ERole.HARVEST_CHIEF, ERole.CALIBRATOR, ERole.INDEPENDENT_FARMER],
    iconPath: 'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  },
];

interface SidebarProps {
  onClose?: () => void;
}

const Sidebar = ({ onClose }: SidebarProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isInitialized, logout } = useAuthContext();
  const { confirm, dialog } = useConfirmModal();

  const isReady = isInitialized && !!user;

  const userRolesAll = [
    ...(user?.userRoles ?? []),
    ...(user?.cooperatives?.flatMap((c) => c.roles) ?? []),
  ];

  const visibleItems = isReady
    ? NAV_ITEMS.filter((item) =>
        item.roles.some((r) => user?.isSuperadmin || userRolesAll.includes(r)),
      )
    : [];

  const handleLogout = async () => {
    const ok = await confirm({
      title: '¿Cerrar sesión?',
      description: 'Tendrás que iniciar sesión otra vez para volver a entrar.',
      confirmLabel: 'Cerrar sesión',
      cancelLabel: 'Mantener sesión',
      variant: 'destructive',
    });
    if (!ok) return;
    logout();
    router.replace(AUTH_ROUTES.LOGIN);
  };

  return (
    <aside className="flex h-full w-64 flex-col bg-white shadow-sm">
      <div className="flex h-16 items-center gap-3 border-b-2 border-gray-200 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#27ae60]">
          <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364-.707-.707M6.343 6.343l-.707-.707m12.728 0-.707.707M6.343 17.657l-.707.707" />
          </svg>
        </div>
        <span className="text-lg font-bold tracking-tight text-gray-900">GaIA</span>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto cursor-pointer rounded-lg p-1.5 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {isReady ? (
          <ul className="space-y-1">
            {visibleItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    prefetch
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[#27ae60]/15 text-[#1d8348]'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={item.iconPath} />
                    </svg>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <SidebarSkeleton />
        )}
      </nav>

      <div className="border-t-2 border-gray-200 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#27ae60]/15 text-sm font-bold text-[#1d8348]">
            {user?.fullName?.charAt(0).toUpperCase() ?? '·'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">{user?.fullName ?? '—'}</p>
            <p className="truncate text-xs text-gray-600">{user?.email ?? ''}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          disabled={!isReady}
          className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" strokeWidth={2.2} />
          Cerrar sesión
        </button>
      </div>
      {dialog}
    </aside>
  );
};

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <div className="hidden md:flex md:shrink-0">
          <Sidebar />
        </div>

        {sidebarOpen && (
          <div className="fixed inset-0 z-40 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="relative z-50 flex">
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </div>
          </div>
        )}

        <div className="flex flex-1 flex-col overflow-hidden">
          <header className="flex h-14 items-center gap-4 border-b-2 border-gray-200 bg-white px-4 md:hidden">
            <button
              onClick={() => setSidebarOpen(true)}
              className="cursor-pointer rounded-lg p-1.5 text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
              aria-label="Abrir menú"
            >
              <Menu className="h-6 w-6" strokeWidth={2} />
            </button>
            <span className="text-lg font-bold tracking-tight text-gray-900">GaIA</span>
          </header>

          <main className="flex flex-1 flex-col overflow-hidden">
            <SmoothScroll className="flex-1 overflow-y-auto p-4 pb-24 md:p-6 md:pb-6">
              {children}
            </SmoothScroll>
          </main>
        </div>

        <BottomNav />
        <SessionExpiredModal />
        <OfflineIndicator />
        <PwaInstallBanner />
      </div>
    </AuthGuard>
  );
};

export default AppLayout;
