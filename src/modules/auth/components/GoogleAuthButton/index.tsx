'use client';

import { Button } from '@/components/ui/button';
import { useBoolean } from '@/@common/hooks/useBoolean';
import { MoveRight } from 'lucide-react';

interface GoogleAuthButtonProps {
  /** Pre-selects this Google account, bypassing the picker if the session is alive. */
  loginHint?: string;
  /** Google OAuth prompt mode. `none` = silent; falls back to picker via error handling. */
  prompt?: 'none' | 'select_account' | 'consent';
  /** Override the rendered label (e.g. "Continuar como Juan"). */
  label?: string;
  /** Tailwind override for the button (e.g. fill primary for the "returning user" CTA). */
  className?: string;
  variant?: 'outline' | 'default';
}

/**
 * Redirects to the backend Google OAuth flow.
 * The backend ends the round trip at /auth/google/success?token=...
 *
 * When `loginHint` is provided the user is taken straight to that account.
 * `prompt='none'` performs a silent login; if Google rejects it (no active
 * Google session, revoked access) the backend's error handler must fall back
 * to the regular picker.
 */
export const GoogleAuthButton = ({
  loginHint,
  prompt,
  label,
  className,
  variant = 'outline',
}: GoogleAuthButtonProps) => {
  const loading = useBoolean();

  const handleClick = () => {
    loading.on();
    const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/google`);
    if (loginHint) url.searchParams.set('login_hint', loginHint);
    if (prompt) url.searchParams.set('prompt', prompt);
    window.location.href = url.toString();
  };

  return (
    <Button
      variant={variant}
      type="button"
      onClick={handleClick}
      isLoading={loading.active}
      className={`w-full gap-2 h-11 ${className ?? ''}`}
      size="lg"
    >
      {!loading.active && !loginHint && (
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
      )}
      {loading.active ? 'Redirigiendo...' : (label ?? 'Continuar con Google')}
      {loginHint && <MoveRight className="h-11 w-11 ml-1" />}
    </Button>
  );
};
