import type { AuthUser } from '../types/auth.types';
import { APP_ROUTES } from '@/@common/constants/routes';

/** Returns the home route for a user based on their roles. */
export const getHomeRoute = (user: AuthUser): string => {
  if (user.userRoles?.includes('independent_farmer')) {
    return APP_ROUTES.INDEPENDENT_DASHBOARD;
  }
  return APP_ROUTES.DASHBOARD;
};
