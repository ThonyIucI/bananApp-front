/**
 * Tipos de valor para los detalles dinámicos EAV de un task_type.
 * Deben coincidir con el enum `EDetailValueType` del backend.
 */
export enum EDetailValueType {
  TEXT = 'text',
  NUMERIC = 'numeric',
  DATE = 'date',
  BOOLEAN = 'boolean',
  ENUM = 'enum',
}

/**
 * Catálogo de labores agrícolas soportadas (EAV).
 * Las keys coinciden con `task_types.key` en backend (seed-task-types.service.ts).
 */
export enum ETaskTypeKey {
  BUNDLING = 'bundling',
  HARVEST = 'harvest',
  PRUNING = 'pruning',
  IRRIGATION = 'irrigation',
  FERTILIZATION_ORGANIC = 'fertilization_organic',
  FERTILIZATION_FOLIAR = 'fertilization_foliar',
  PEST_CONTROL_BIOLOGICAL = 'pest_control_biological',
  MEASUREMENT = 'measurement',
  PLANTING = 'planting',
  WEEDING = 'weeding',
  MULCHING = 'mulching',
  COVER_CROP_SEEDING = 'cover_crop_seeding',
  SOIL_ANALYSIS = 'soil_analysis',
  SAP_ANALYSIS = 'sap_analysis',
  NECK_PROTECTOR = 'neck_protector',
}

export type TTaskTypeKey = `${ETaskTypeKey}`;

/**
 * Etiqueta legible por defecto para cada task_type.
 * El backend también envía `label` en cada TaskType — usar el del backend cuando esté disponible;
 * este mapa sirve de fallback y para íconos/colores.
 */
export const taskTypeLabels: Record<ETaskTypeKey, string> = {
  [ETaskTypeKey.BUNDLING]: 'Enfunde',
  [ETaskTypeKey.HARVEST]: 'Cosecha',
  [ETaskTypeKey.PRUNING]: 'Poda',
  [ETaskTypeKey.IRRIGATION]: 'Riego',
  [ETaskTypeKey.FERTILIZATION_ORGANIC]: 'Abonamiento orgánico',
  [ETaskTypeKey.FERTILIZATION_FOLIAR]: 'Aplicación foliar',
  [ETaskTypeKey.PEST_CONTROL_BIOLOGICAL]: 'Control biológico de plagas',
  [ETaskTypeKey.MEASUREMENT]: 'Medición',
  [ETaskTypeKey.PLANTING]: 'Siembra',
  [ETaskTypeKey.WEEDING]: 'Deshierbo',
  [ETaskTypeKey.MULCHING]: 'Mulching',
  [ETaskTypeKey.COVER_CROP_SEEDING]: 'Siembra de cobertura',
  [ETaskTypeKey.SOIL_ANALYSIS]: 'Análisis de suelo',
  [ETaskTypeKey.SAP_ANALYSIS]: 'Análisis de savia',
  [ETaskTypeKey.NECK_PROTECTOR]: 'Cuello de monje',
};

/**
 * Labores principales para cultivo de banano — las únicas que se muestran
 * en el listado de actividades y en el wizard de creación.
 */
export const BANANA_PRIMARY_TASK_TYPE_KEYS: TTaskTypeKey[] = [
  ETaskTypeKey.SAP_ANALYSIS,
  ETaskTypeKey.FERTILIZATION_FOLIAR,
  ETaskTypeKey.HARVEST,
  ETaskTypeKey.NECK_PROTECTOR,
  ETaskTypeKey.WEEDING,
  ETaskTypeKey.BUNDLING,
  ETaskTypeKey.IRRIGATION,
];
