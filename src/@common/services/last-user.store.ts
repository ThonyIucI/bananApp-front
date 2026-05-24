/**
 * Cache de cuentas autenticadas recientemente, persistente entre logouts.
 * Permite al login mostrar "Continuar como [usuario]" o un selector de cuentas
 * cuando hay varias. Nunca contiene tokens ni secretos.
 */

const LAST_USERS_KEY = 'gaia_last_users';
const LEGACY_LAST_USER_KEY = 'gaia_last_user';

const MAX_REMEMBERED_ACCOUNTS = 6;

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
  /** Timestamp ISO del último login con esta cuenta. Sirve para ordenar el listado. */
  lastUsedAt?: string;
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
    (v.avatarUrl === undefined || typeof v.avatarUrl === 'string') &&
    (v.lastUsedAt === undefined || typeof v.lastUsedAt === 'string')
  );
};

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

const sortByRecency = (users: TLastUser[]): TLastUser[] =>
  [...users].sort((a, b) => (b.lastUsedAt ?? '').localeCompare(a.lastUsedAt ?? ''));

const readRaw = (): TLastUser[] => {
  if (typeof window === 'undefined') return [];

  const raw = localStorage.getItem(LAST_USERS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(isLastUser);
        if (valid.length !== parsed.length) {
          localStorage.setItem(LAST_USERS_KEY, JSON.stringify(valid));
        }
        return valid;
      }
      localStorage.removeItem(LAST_USERS_KEY);
    } catch {
      localStorage.removeItem(LAST_USERS_KEY);
    }
  }

  // Migración del formato anterior (single user) al nuevo array.
  const legacyRaw = localStorage.getItem(LEGACY_LAST_USER_KEY);
  if (!legacyRaw) return [];
  try {
    const parsed = JSON.parse(legacyRaw) as unknown;
    if (isLastUser(parsed)) {
      const seeded: TLastUser[] = [{ ...parsed, lastUsedAt: parsed.lastUsedAt ?? new Date().toISOString() }];
      localStorage.setItem(LAST_USERS_KEY, JSON.stringify(seeded));
      localStorage.removeItem(LEGACY_LAST_USER_KEY);
      return seeded;
    }
    localStorage.removeItem(LEGACY_LAST_USER_KEY);
  } catch {
    localStorage.removeItem(LEGACY_LAST_USER_KEY);
  }
  return [];
};

const writeRaw = (users: TLastUser[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LAST_USERS_KEY, JSON.stringify(users));
};

/** Listado de cuentas conocidas ordenado por uso reciente. */
export const getLastUsers = (): TLastUser[] => sortByRecency(readRaw());

/** Cuenta más reciente, o `null` si nunca hubo login en este dispositivo. */
export const getMostRecentUser = (): TLastUser | null => {
  const users = getLastUsers();
  return users[0] ?? null;
};

// --- Suscripción reactiva (compatible con useSyncExternalStore) ---

type TListener = () => void;
const listeners = new Set<TListener>();
let cachedSnapshot: TLastUser[] | null = null;
const EMPTY_SNAPSHOT: TLastUser[] = [];

const emit = (): void => {
  cachedSnapshot = null;
  listeners.forEach((listener) => listener());
};

/** Guarda o actualiza una cuenta y la mueve al inicio (orden por uso reciente). */
export const upsertLastUser = (data: Omit<TLastUser, 'lastUsedAt'>): TLastUser => {
  const normalizedEmail = normalizeEmail(data.email);
  const next: TLastUser = {
    ...data,
    email: normalizedEmail,
    lastUsedAt: new Date().toISOString(),
  };

  const existing = readRaw().filter((u) => normalizeEmail(u.email) !== normalizedEmail);
  const merged = sortByRecency([next, ...existing]).slice(0, MAX_REMEMBERED_ACCOUNTS);

  writeRaw(merged);
  emit();
  return next;
};

/** Elimina una cuenta del listado por email. */
export const removeLastUser = (email: string): void => {
  const normalized = normalizeEmail(email);
  const filtered = readRaw().filter((u) => normalizeEmail(u.email) !== normalized);
  writeRaw(filtered);
  emit();
};

/** Limpia todas las cuentas recordadas (logout-everywhere). */
export const clearLastUsers = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(LAST_USERS_KEY);
  localStorage.removeItem(LEGACY_LAST_USER_KEY);
  emit();
};

/**
 * Subscribe a cambios en el listado de cuentas. Devuelve la función de unsubscribe.
 * Compatible con `useSyncExternalStore`. Reacciona también a cambios en otras pestañas
 * vía el evento `storage` del navegador.
 */
export const subscribeLastUsers = (listener: TListener): (() => void) => {
  listeners.add(listener);

  let onStorage: ((e: StorageEvent) => void) | null = null;
  if (typeof window !== 'undefined') {
    onStorage = (e: StorageEvent) => {
      if (e.key === LAST_USERS_KEY || e.key === LEGACY_LAST_USER_KEY) {
        cachedSnapshot = null;
        listener();
      }
    };
    window.addEventListener('storage', onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (onStorage) window.removeEventListener('storage', onStorage);
  };
};

/**
 * Snapshot estable para `useSyncExternalStore` (referencialmente igual hasta el
 * siguiente `emit`, evita el bucle infinito que tendría llamar a `getLastUsers`
 * directamente).
 */
export const getLastUsersSnapshot = (): TLastUser[] => {
  if (typeof window === 'undefined') return EMPTY_SNAPSHOT;
  if (cachedSnapshot === null) cachedSnapshot = getLastUsers();
  return cachedSnapshot;
};

/** Snapshot SSR para `useSyncExternalStore` — referencia vacía estable. */
export const getLastUsersServerSnapshot = (): TLastUser[] => EMPTY_SNAPSHOT;

// --- Compatibilidad con el API anterior (un único usuario) ---

/** @deprecated Usar `getMostRecentUser` o `getLastUsers`. */
export const getLastUser = (): TLastUser | null => getMostRecentUser();

/** @deprecated Usar `upsertLastUser`. */
export const setLastUser = (data: Omit<TLastUser, 'lastUsedAt'>): TLastUser => upsertLastUser(data);

/** @deprecated Usar `removeLastUser` o `clearLastUsers`. */
export const clearLastUser = (): void => clearLastUsers();
