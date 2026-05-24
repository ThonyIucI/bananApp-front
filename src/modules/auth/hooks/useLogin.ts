'use client';

import { useRouter } from 'next/navigation';
import { loginRequest, getProfileRequest } from '../services/auth.service';
import type { LoginFormValues } from '../schemas/login.schema';
import { useAuthContext } from '../context/auth.context';
import useRequest from '@/@common/hooks/useRequest';
import type { AuthUser } from '../types/auth.types';
import { getHomeRoute } from '../utils/route.utils';
import { EAuthMethod, upsertLastUser } from '@/@common/services/last-user.store';

const ACCESS_TOKEN_KEY = 'gaia_at';

export const useLogin = () => {
  const router = useRouter();
  const { setSession } = useAuthContext();

  const { loading, handler } = useRequest<AuthUser, [LoginFormValues]>(
    false,
    async (values) => {
      const loginResult = await loginRequest(values);

      // Store token so apiClient interceptor can attach it to the profile request
      localStorage.setItem(
        ACCESS_TOKEN_KEY,
        JSON.stringify({ token: loginResult.accessToken, user: loginResult.user }),
      );

      const profile = await getProfileRequest();

      setSession(profile, loginResult.accessToken);
      // This hook only handles email+password login. The Google flow
      // sets authMethod=EAuthMethod.GOOGLE inside auth/google/success.
      upsertLastUser({
        email: profile.email,
        fullName: profile.fullName,
        authMethod: EAuthMethod.EMAIL,
        avatarUrl: profile.pictureUrl ?? undefined,
      });
      router.push(getHomeRoute(profile));
      return profile;
    },
  );

  return { login: handler, isPending: loading };
};
