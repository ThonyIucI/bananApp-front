/**
 * Cache of the last-authenticated user metadata, persisted across logouts.
 * Used by the login screen to show "Continuar como [usuario]" UX
 * instead of an empty form. Never contains tokens or secrets.
 */

const LAST_USER_KEY = 'gaia_last_user';

export enum EAuthMethod {
  EMAIL = 'email',
  GOOGLE = 'google',
}

export type TAuthMethod = `${EAuthMethod}`;

export interface TLastUser {
  email: string;
  fullName: string;
  authMethod: EAuthMethod;
  avatarUrl?: string;
}

const isAuthMethod = (value: unknown): value is EAuthMethod =>
  value === EAuthMethod.EMAIL || value === EAuthMethod.GOOGLE;

const isLastUser = (value: unknown): value is TLastUser => {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.email === 'string' &&
    typeof v.fullName === 'string' &&
    isAuthMethod(v.authMethod) &&
    (v.avatarUrl === undefined || typeof v.avatarUrl === 'string')
  );
};

/** Read the cached last user from localStorage. Returns null if missing or invalid. */
export const getLastUser = (): TLastUser | null => {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(LAST_USER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isLastUser(parsed)) {
      localStorage.removeItem(LAST_USER_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(LAST_USER_KEY);
    return null;
  }
};

/** Persist last user metadata (called after a successful login). */
export const setLastUser = (data: TLastUser): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LAST_USER_KEY, JSON.stringify(data));
};

/** Clear last user cache (called when user clicks "Usar otra cuenta"). */
export const clearLastUser = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(LAST_USER_KEY);
};
