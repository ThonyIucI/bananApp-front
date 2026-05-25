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
  PEST_CONTROL_BIOLOGICAL = 'pest_control_biological',
  MEASUREMENT = 'measurement',
  PLANTING = 'planting',
  WEEDING = 'weeding',
  MULCHING = 'mulching',
  COVER_CROP_SEEDING = 'cover_crop_seeding',
  SOIL_ANALYSIS = 'soil_analysis',
}

export type TTaskTypeKey = `${ETaskTypeKey}`;

/**
 * Tipos de valor en `task_type_detail_schemas.value_type`.
 * Controla qué columna de `field_task_details` se llena y qué input renderiza el form.
 */
export enum EDetailValueType {
  TEXT = 'text',
  NUMERIC = 'numeric',
  DATE = 'date',
  BOOLEAN = 'boolean',
  ENUM = 'enum',
}

export type TDetailValueType = `${EDetailValueType}`;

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
  [ETaskTypeKey.PEST_CONTROL_BIOLOGICAL]: 'Control biológico de plagas',
  [ETaskTypeKey.MEASUREMENT]: 'Medición',
  [ETaskTypeKey.PLANTING]: 'Siembra',
  [ETaskTypeKey.WEEDING]: 'Deshierbo',
  [ETaskTypeKey.MULCHING]: 'Mulching',
  [ETaskTypeKey.COVER_CROP_SEEDING]: 'Siembra de cobertura',
  [ETaskTypeKey.SOIL_ANALYSIS]: 'Análisis de suelo',
};
