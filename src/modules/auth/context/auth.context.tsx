'use client';

import { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import type { AuthUser } from '../types/auth.types';
import { AUTH_ROUTES } from '@/@common/constants/routes';
import { getProfileRequest } from '../services/auth.service';
import { ApiError } from '@/lib/api/client';
import { migrateLegacyStorage } from '@/@common/utils/migrate-storage';
import { clearLastUser } from '@/@common/services/last-user.store';

const ACCESS_TOKEN_KEY = 'gaia_at';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  sessionExpired: boolean;
  isSuperadmin: boolean;
  setSession: (user: AuthUser, accessToken: string) => void;
  clearSession: () => void;
  logout: () => void;
  subPlotSessionExpired: () => void;
}

type State = {
  user: AuthUser | null;
  accessToken: string | null;
  sessionExpired: boolean;
  isInitialized: boolean;
  isSuperadmin: boolean;
};

type Action =
  | { type: 'INIT'; user: AuthUser | null; accessToken: string | null }
  | { type: 'SET_SESSION'; user: AuthUser; accessToken: string }
  | { type: 'REFRESH_USER'; user: AuthUser }
  | { type: 'CLEAR_SESSION' }
  | { type: 'SESSION_EXPIRED' };

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'INIT':
      return {
        ...state,
        user: action.user,
        isSuperadmin: action.user?.isSuperadmin ?? false,
        accessToken: action.accessToken,
        isInitialized: true,
      };
    case 'SET_SESSION':
      return {
        user: action.user,
        accessToken: action.accessToken,
        isSuperadmin: action.user?.isSuperadmin,
        sessionExpired: false,
        isInitialized: true,
      };
    case 'REFRESH_USER':
      return {
        ...state,
        user: action.user,
        isSuperadmin: action.user?.isSuperadmin ?? false,
      };
    case 'CLEAR_SESSION':
      return {
        user: null,
        accessToken: null,
        sessionExpired: false,
        isInitialized: true,
        isSuperadmin: false,
      };
    case 'SESSION_EXPIRED':
      return { ...state, sessionExpired: true };
  }
};

const AuthContext = createContext<AuthState | null>(null);

export { AUTH_ROUTES };

const writeStorage = (token: string, user: AuthUser): void => {
  localStorage.setItem(ACCESS_TOKEN_KEY, JSON.stringify({ token, user }));
};

const clearStorage = (): void => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, {
    user: null,
    accessToken: null,
    sessionExpired: false,
    isInitialized: false,
    isSuperadmin: false,
  });

  useEffect(() => {
    migrateLegacyStorage();

    const stored = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!stored) {
      dispatch({ type: 'INIT', user: null, accessToken: null });
      return;
    }

    let token: string | null = null;
    let cachedUser: AuthUser | null = null;
    try {
      const parsed = JSON.parse(stored) as { token: string; user: AuthUser };
      token = parsed.token ?? null;
      cachedUser = parsed.user ?? null;
    } catch {
      clearStorage();
      dispatch({ type: 'INIT', user: null, accessToken: null });
      return;
    }

    if (!token) {
      clearStorage();
      dispatch({ type: 'INIT', user: null, accessToken: null });
      return;
    }

    // Optimistic init from cached user — UI is interactive immediately,
    // even before the background /auth/profile refresh resolves.
    dispatch({ type: 'INIT', user: cachedUser, accessToken: token });

    getProfileRequest()
      .then((profile) => {
        writeStorage(token, profile);
        dispatch({ type: 'REFRESH_USER', user: profile });
      })
      .catch((err: unknown) => {
        // Only sign the user out on an explicit 401 from the profile endpoint.
        // Timeouts, 5xx, ECONNABORTED, ERR_NETWORK preserve the cached session.
        if (err instanceof ApiError && err.status === 401) {
          clearStorage();
          dispatch({ type: 'SESSION_EXPIRED' });
        }
      });
  }, []);

  useEffect(() => {
    const handler = () => dispatch({ type: 'SESSION_EXPIRED' });
    window.addEventListener('session:expired', handler);
    return () => window.removeEventListener('session:expired', handler);
  }, []);

  const setSession = useCallback((user: AuthUser, accessToken: string) => {
    writeStorage(accessToken, user);
    dispatch({ type: 'SET_SESSION', user, accessToken });
  }, []);

  const clearSession = useCallback(() => {
    clearStorage();
    dispatch({ type: 'CLEAR_SESSION' });
  }, []);

  // Explicit user-initiated logout. Same effect as clearSession, plus
  // wipes the "last user" cache so the next login screen is fully blank.
  const logout = useCallback(() => {
    clearStorage();
    clearLastUser();
    dispatch({ type: 'CLEAR_SESSION' });
  }, []);

  const subPlotSessionExpired = useCallback(() => {
    dispatch({ type: 'SESSION_EXPIRED' });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: !!state.accessToken,
        isInitialized: state.isInitialized,
        sessionExpired: state.sessionExpired,
        isSuperadmin: state.isSuperadmin,
        setSession,
        clearSession,
        logout,
        subPlotSessionExpired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/** Returns the current auth context. Must be used inside AuthProvider. */
export const useAuthContext = (): AuthState => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext must be used within <AuthProvider>');
  return context;
};
