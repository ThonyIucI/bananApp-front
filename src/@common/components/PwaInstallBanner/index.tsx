'use client';

import { useState, useEffect } from 'react';
import { X, Download } from 'lucide-react';
import { useBoolean } from '@/@common/hooks/useBoolean';

const PWA_DISMISSED_KEY = 'cultiv_pwa_dismissed_until';
const DISMISS_DAYS = 30;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Non-intrusive bottom banner that prompts the user to install CultivApp as a PWA.
 * Only renders when the browser fires `beforeinstallprompt`. Dismissal is remembered
 * for 30 days via localStorage.
 */
export const PwaInstallBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const isMounted =useBoolean();

  useEffect(() => {
    isMounted.on();

    const dismissedUntil = localStorage.getItem(PWA_DISMISSED_KEY);
    if (dismissedUntil && Date.now() < Number(dismissedUntil)) return;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setVisible(false);
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    const until = Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000;
    localStorage.setItem(PWA_DISMISSED_KEY, String(until));
    setVisible(false);
  };

  if (!isMounted.active || !visible) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 z-40 animate-banner-in md:left-auto md:right-6 md:w-80"
      role="complementary"
      aria-label="Recomendación de instalación"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-lg shadow-black/8">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#27ae60]">
          <Download className="h-5 w-5 text-white" strokeWidth={2} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900">Instala la app</p>
          <p className="text-xs text-gray-500">Acceso rápido desde tu pantalla de inicio</p>
        </div>

        <button
          onClick={handleInstall}
          className="flex h-11 flex-shrink-0 cursor-pointer items-center rounded-xl bg-[#27ae60] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#219a52] active:scale-[.97]"
        >
          Instalar
        </button>

        <button
          onClick={handleDismiss}
          aria-label="Cerrar recomendación"
          className="-mr-1 flex h-8 w-8 flex-shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
