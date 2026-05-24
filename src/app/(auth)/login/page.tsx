'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LoginForm } from '@/modules/auth/components/LoginForm';
import { AuthNavbar } from '@/modules/auth/components/AuthNavbar';
import { GoogleAuthButton } from '@/modules/auth/components/GoogleAuthButton';
import ReturningUserCard from '@/@common/components/ReturningUserCard';
import ReturningPasswordForm from '@/modules/auth/components/ReturningPasswordForm';
import { EAuthMethod, clearLastUser, getLastUser, type TLastUser } from '@/@common/services/last-user.store';
import { useBoolean } from '@/@common/hooks/useBoolean';
import { AUTH_ROUTES } from '@/@common/constants/routes';
import { ArrowLeft, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

const LoginPage = () => {
  const [lastUser, setLastUserState] = useState<TLastUser | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const showEmailForm = useBoolean();

  useEffect(() => {
    setLastUserState(getLastUser());
    setHydrated(true);
  }, []);

  const handleUseAnother = () => {
    clearLastUser();
    setLastUserState(null);
    showEmailForm.off();
  };

  return (
    <>
      <AuthNavbar action={{ label: 'Crear cuenta', href: AUTH_ROUTES.REGISTER }} />

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="rounded-3xl border-2 border-gray-200 bg-white/95 px-6 py-8 shadow-xl shadow-emerald-900/5 backdrop-blur-sm">
            {hydrated && lastUser ? (
              <ReturningUserCard
                user={lastUser}
                onUseAnother={handleUseAnother}
                continueSlot={
                  lastUser.authMethod === EAuthMethod.GOOGLE ? (
                    <GoogleAuthButton
                      loginHint={lastUser.email}
                      variant="default"
                      label={`Continuar como ${lastUser.fullName.split(' ')[0]}`}
                      className="bg-[#27ae60] text-white hover:bg-[#219a52]"
                    />
                  ) : (
                    <ReturningPasswordForm email={lastUser.email} />
                  )
                }
              />
            ) : (
              <>
                <div className="mb-6 flex flex-col items-center">
                  <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                    Inicia sesión en GaIA
                  </h1>
                  <p className="text-center text-sm text-gray-700">
                    ¿No tienes cuenta?{' '}
                    <Link href={AUTH_ROUTES.REGISTER} className="font-semibold text-[#1d8348] hover:underline">
                      Regístrate gratis
                    </Link>
                  </p>
                </div>

                {showEmailForm.active ? (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={showEmailForm.off}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-gray-700 underline-offset-4 hover:text-[#1d8348] hover:underline"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={2.2} />
                      Volver
                    </button>
                    <LoginForm />
                  </div>
                ) : (
                  <>
                    <GoogleAuthButton />
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={showEmailForm.on}
                      className="mt-3 h-11 w-full border-2 border-gray-400"
                      size="lg"
                    >
                      <Mail />
                      Continuar con correo
                    </Button>
                  </>
                )}
              </>
            )}
          </div>

          <p className="mt-4 text-center text-xs text-gray-700">
            GaIA · Agricultura regenerativa con IA
          </p>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
