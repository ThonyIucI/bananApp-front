/**
 * Central enum for all user roles in GaIA.
 * Use ERole.X everywhere instead of hardcoded strings.
 */
export enum ERole {
  SUPERADMIN = 'superadmin',
  ADMIN = 'admin',
  MEMBER = 'member',
  BAGGER = 'bagger',
  HARVEST_CHIEF = 'harvest_chief',
  CALIBRATOR = 'calibrator',
  INDEPENDENT_FARMER = 'independent_farmer',
}

export type TRole = `${ERole}`;

export const roleLabels: Record<ERole, string> = {
  [ERole.SUPERADMIN]: 'Super administrador',
  [ERole.ADMIN]: 'Administrador',
  [ERole.MEMBER]: 'Miembro',
  [ERole.BAGGER]: 'Enfundador',
  [ERole.HARVEST_CHIEF]: 'Jefe de cosecha',
  [ERole.CALIBRATOR]: 'Calibrador',
  [ERole.INDEPENDENT_FARMER]: 'Agricultor independiente',
};

export const ALL_ROLES: ERole[] = Object.values(ERole);

export const COOPERATIVE_ROLES: ERole[] = [
  ERole.SUPERADMIN,
  ERole.ADMIN,
  ERole.MEMBER,
  ERole.BAGGER,
  ERole.HARVEST_CHIEF,
  ERole.CALIBRATOR,
];
