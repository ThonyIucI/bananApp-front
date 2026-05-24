import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/modules/auth/context/auth.context';
import { PageTransition } from '@/@common/components/PageTransition';
import { OfflineProvider } from '@/lib/offline/OfflineProvider';
import RouteProgressBar from '@/@common/components/RouteProgressBar';
import { DevSWKill } from '@/@common/components/DevSWKill';
import Toaster from '@/components/ui/sonner';

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const APP_NAME = 'GaIA';
const APP_DESCRIPTION =
  'Agricultura regenerativa con inteligencia artificial. Regenera tu suelo, restaura tu equilibrio.';

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: `${APP_NAME} · Agricultura regenerativa con IA`,
  description: APP_DESCRIPTION,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: APP_NAME,
  },
  formatDetection: { telephone: false },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#27ae60',
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
};

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <html lang="es" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <DevSWKill />
        <RouteProgressBar />
        <OfflineProvider>
          <AuthProvider>
            <PageTransition>{children}</PageTransition>
          </AuthProvider>
        </OfflineProvider>
        <Toaster />
        <div id="overlays"></div>
      </body>
    </html>
  );
};

export default RootLayout;
