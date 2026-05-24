'use client';

import useRequest from '@/@common/hooks/useRequest';
import { completeRegistrationRequest, getProfileRequest } from '../services/auth.service';
import { useAuthContext } from '../context/auth.context';
import type { TCompleteRegistrationPayload } from '../types/auth.types';
import type { AuthUser } from '../types/auth.types';
import { EAuthMethod, upsertLastUser } from '@/@common/services/last-user.store';

const ACCESS_TOKEN_KEY = 'gaia_at';

/**
 * Verifica el código y crea la cuenta con los datos del perfil.
 * Si tiene éxito, inicia la sesión automáticamente.
 */
export const useCompleteRegistration = () => {
  const { setSession } = useAuthContext();

  const { loading, handler } = useRequest<AuthUser, [TCompleteRegistrationPayload]>(
    false,
    async (payload) => {
      const res = await completeRegistrationRequest(payload);
      const result = res.data;

      localStorage.setItem(
        ACCESS_TOKEN_KEY,
        JSON.stringify({ token: result.accessToken, user: result.user }),
      );

      const profile = await getProfileRequest();
      setSession(profile, result.accessToken);
      upsertLastUser({
        email: profile.email,
        fullName: profile.fullName,
        authMethod: EAuthMethod.EMAIL,
        avatarUrl: profile.pictureUrl ?? undefined,
      });
      return profile;
    },
  );

  return { loading, handler };
};
