interface TGoogleOAuthOptions {
  /** Pre-selecciona una cuenta Google concreta y se salta el picker si la sesión Google sigue activa. */
  loginHint?: string;
  /** Modo del prompt OAuth. `none` = silencioso; el backend debe caer al picker si Google lo rechaza. */
  prompt?: 'none' | 'select_account' | 'consent';
}

/**
 * Redirige el navegador al flujo OAuth de Google que sirve el backend.
 * Se exporta como utilidad para que pueda invocarse sin renderizar el botón
 * (por ejemplo, al elegir una cuenta Google del listado de cuentas recordadas
 * — ahí queremos llevar al usuario directo a Google con un solo click).
 */
export const redirectToGoogleOAuth = ({ loginHint, prompt }: TGoogleOAuthOptions = {}): void => {
  const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/google`);
  if (loginHint) url.searchParams.set('login_hint', loginHint);
  if (prompt) url.searchParams.set('prompt', prompt);
  window.location.href = url.toString();
};
