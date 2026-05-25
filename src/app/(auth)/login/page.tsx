'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Mail } from 'lucide-react';
import { LoginForm } from '@/modules/auth/components/LoginForm';
import { AuthNavbar } from '@/modules/auth/components/AuthNavbar';
import { GoogleAuthButton } from '@/modules/auth/components/GoogleAuthButton';
import ReturningUserCard from '@/@common/components/ReturningUserCard';
import AccountList from '@/@common/components/AccountList';
import ReturningPasswordForm from '@/modules/auth/components/ReturningPasswordForm';
import {
  EAuthMethod,
  getLastUsersServerSnapshot,
  getLastUsersSnapshot,
  removeLastUser,
  subscribeLastUsers,
  type TLastUser,
} from '@/@common/services/last-user.store';
import { useConfirmModal } from '@/@common/hooks/useConfirmModal';
import { AUTH_ROUTES } from '@/@common/constants/routes';
import { Button } from '@/components/ui/button';
import { redirectToGoogleOAuth } from '@/modules/auth/utils/google-oauth';

enum EView {
  /** Render derivado del listado de cuentas: picker / returning / fresh según `users.length`. */
  AUTO = 'auto',
  /** Usuario eligió expandir el formulario de email + password manualmente. */
  EMAIL_FORM = 'email-form',
  /** Usuario eligió "Cambiar de cuenta" o "Usar otra cuenta" en single-account. */
  FRESH = 'fresh',
  /** Usuario eligió una cuenta específica del picker (multi-account). */
  PICKED = 'picked',
}

const VIEW_TRANSITION = { duration: 0.25, ease: 'easeOut' as const };

const LoginPage = () => {
  const users = useSyncExternalStore(
    subscribeLastUsers,
    getLastUsersSnapshot,
    getLastUsersServerSnapshot,
  );
  const [pickedEmail, setPickedEmail] = useState<string | null>(null);
  const [view, setView] = useState<EView>(EView.AUTO);
  /** Email de la cuenta cuyo redirect a Google está en curso (single-click desde el picker). */
  const [redirectingEmail, setRedirectingEmail] = useState<string | null>(null);
  const { confirm, dialog } = useConfirmModal();
console.log(users);

  const activeUser = useMemo<TLastUser | null>(() => {
    if (view === EView.PICKED && pickedEmail) {
      return users.find((u) => u.email === pickedEmail) ?? null;
    }
    if (view === EView.AUTO && users.length === 1) {
      return users[0];
    }
    return null;
  }, [view, pickedEmail, users]);

  const showAccountList = view === EView.AUTO && users.length > 1;
  const showReturningCard = !!activeUser && (view === EView.AUTO || view === EView.PICKED);
  const showFreshLogin = view === EView.FRESH || (view === EView.AUTO && users.length === 0);
  const showEmailForm = view === EView.EMAIL_FORM;

  const continueSlot = useMemo(() => {
    if (!activeUser) return null;
    if (activeUser.authMethod === EAuthMethod.GOOGLE) {
      return (
        <GoogleAuthButton
          loginHint={activeUser.email}
          variant="default"
          label={`Continuar como ${activeUser.fullName.split(' ')[0]}`}
          className="bg-[#27ae60] text-white hover:bg-[#219a52]"
        />
      );
    }
    return <ReturningPasswordForm email={activeUser.email} />;
  }, [activeUser]);

  const goAuto = () => {
    setPickedEmail(null);
    setView(EView.AUTO);
  };

  const handlePickAccount = (user: TLastUser) => {
    if (user.authMethod === EAuthMethod.GOOGLE) {
      // Google: un solo click — redirige inmediatamente al flujo OAuth con login_hint.
      setRedirectingEmail(user.email);
      redirectToGoogleOAuth({ loginHint: user.email });
      return;
    }
    // Email: pasa a la vista de contraseña ya con el correo conocido.
    setPickedEmail(user.email);
    setView(EView.PICKED);
  };

  const handleUseAnotherFromReturning = () => {
    if (users.length > 1) {
      goAuto();
      return;
    }
    setView(EView.FRESH);
  };

  const handleOpenEmailForm = () => {
    setView(EView.EMAIL_FORM);
  };

  /** Lleva al usuario a la pantalla con la elección Google / correo. */
  const handleAddAnotherAccount = () => {
    setPickedEmail(null);
    setView(EView.FRESH);
  };

  const handleBackFromEmailForm = () => {
    setPickedEmail(null);
    setView(users.length > 0 ? EView.FRESH : EView.AUTO);
  };

  const handleBackFromFresh = () => {
    if (users.length === 0) return;
    goAuto();
  };

  const handleForget = async (user: TLastUser) => {
    const ok = await confirm({
      title: '¿Olvidar esta cuenta?',
      description: `Eliminaremos a ${user.fullName} (${user.email}) de este dispositivo. Podrás volver a iniciar sesión cuando quieras.`,
      confirmLabel: 'Olvidar cuenta',
      cancelLabel: 'Mantener',
      variant: 'destructive',
    });
    if (!ok) return;

    removeLastUser(user.email);
    if (pickedEmail === user.email) setPickedEmail(null);
    setView(EView.AUTO);
  };

  return (
    <>
      <AuthNavbar action={{ label: 'Crear cuenta', href: AUTH_ROUTES.REGISTER }} />

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="rounded-3xl border-2 border-gray-200 bg-white/95 px-6 py-8 shadow-xl shadow-emerald-900/5 backdrop-blur-sm">
            <AnimatePresence mode="wait" initial={false}>
                {showReturningCard && activeUser && (
                  <ReturningUserCard
                    key={`returning-${activeUser.email}`}
                    user={activeUser}
                    continueSlot={continueSlot}
                    onUseAnother={handleUseAnotherFromReturning}
                    useAnotherLabel={users.length > 1 ? 'Cambiar de cuenta' : 'Usar otra cuenta'}
                  />
                )}

                {showAccountList && (
                  <AccountList
                    key="picker"
                    users={users}
                    onPick={handlePickAccount}
                    onForget={handleForget}
                    onAddAnother={handleAddAnotherAccount}
                    pendingEmail={redirectingEmail ?? undefined}
                    disabled={!!redirectingEmail}
                  />
                )}

                {showFreshLogin && (
                  <motion.div
                    key="fresh-login"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={VIEW_TRANSITION}
                  >
                    <div className="mb-6 flex flex-col items-center">
                      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                        Inicia sesión en GaIA
                      </h1>
                      <p className="text-center text-sm text-gray-700">
                        ¿No tienes cuenta?{' '}
                        <Link
                          href={AUTH_ROUTES.REGISTER}
                          className="font-semibold text-[#1d8348] hover:underline"
                        >
                          Regístrate gratis
                        </Link>
                      </p>
                    </div>

                    <GoogleAuthButton />
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={handleOpenEmailForm}
                      className="mt-3 h-11 w-full border-gray-400 gap-2"
                      size="lg"
                    >
                      <Mail />
                      Continuar con correo
                    </Button>

                    {users.length > 0 && (
                      <button
                        type="button"
                        onClick={handleBackFromFresh}
                        className="mt-4 w-full cursor-pointer text-sm font-semibold text-gray-700 underline-offset-4 hover:text-[#1d8348] hover:underline"
                      >
                        Volver a tus cuentas
                      </button>
                    )}
                  </motion.div>
                )}

                {showEmailForm && (
                  <motion.div
                    key="email-form"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={VIEW_TRANSITION}
                    className="space-y-4"
                  >
                    <button
                      type="button"
                      onClick={handleBackFromEmailForm}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-gray-700 underline-offset-4 hover:text-[#1d8348] hover:underline"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={2.2} />
                      Volver
                    </button>
                    <LoginForm />
                  </motion.div>
                )}
            </AnimatePresence>
          </div>

          <p className="mt-4 text-center text-xs text-gray-700">
            GaIA · Agricultura regenerativa con IA
          </p>
        </div>
      </div>
      {dialog}
    </>
  );
};

export default LoginPage;
