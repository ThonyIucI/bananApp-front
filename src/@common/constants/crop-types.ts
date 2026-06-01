/**
 * Catálogo de cultivos soportados por la plataforma.
 * Las keys coinciden con `crop_types.key` en backend (seed-crop-types.service.ts).
 */
export enum ECropTypeKey {
  BANANA = 'banana',
  CACAO = 'cacao',
  COFFEE = 'coffee',
  OIL_PALM = 'oil_palm',
  MANGO = 'mango',
  CITRUS = 'citrus',
  AVOCADO = 'avocado',
  RICE = 'rice',
  MAIZE = 'maize',
  LEGUMES = 'legumes',
  OTHER = 'other',
}

export type TCropTypeKey = `${ECropTypeKey}`;

/**
 * Tipos de ciclo de vida agronómico — controla lógica de UI y calendario.
 */
export enum ELifecycleType {
  CONTINUOUS_PERENNIAL = 'continuous_perennial',
  DETERMINATE_ANNUAL = 'determinate_annual',
  SEASONAL_PERENNIAL = 'seasonal_perennial',
}

export type TLifecycleType = `${ELifecycleType}`;

export const cropTypeLabels: Record<ECropTypeKey, string> = {
  [ECropTypeKey.BANANA]: 'Banano',
  [ECropTypeKey.CACAO]: 'Cacao',
  [ECropTypeKey.COFFEE]: 'Café',
  [ECropTypeKey.OIL_PALM]: 'Palma aceitera',
  [ECropTypeKey.MANGO]: 'Mango',
  [ECropTypeKey.CITRUS]: 'Cítricos',
  [ECropTypeKey.AVOCADO]: 'Palta',
  [ECropTypeKey.RICE]: 'Arroz',
  [ECropTypeKey.MAIZE]: 'Maíz',
  [ECropTypeKey.LEGUMES]: 'Legumbres',
  [ECropTypeKey.OTHER]: 'Otros',
};
