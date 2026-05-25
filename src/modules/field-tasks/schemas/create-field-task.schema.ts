import { customZ } from '@/@common/utils/zod-config';
import { EDetailValueType } from '@/@common/constants/task-types';
import type { TaskTypeDetailSchemaResponse } from '../services/task-type.service';

/**
 * Valores del formulario de actividad. Los detalles dinámicos viven como `details[detailKey]`
 * (record) cuya forma depende del `task_type` seleccionado.
 */
export interface ActivityFormValues {
  plotId: string;
  subPlotId: string;
  taskTypeKey: string;
  performedAt: string;
  performedByUserId: string;
  areaCoveredHa: string;
  cost: string;
  notes: string;
  details: Record<string, string | number | boolean | null>;
}

export const ACTIVITY_FORM_DEFAULT_VALUES: ActivityFormValues = {
  plotId: '',
  subPlotId: '',
  taskTypeKey: '',
  performedAt: '',
  performedByUserId: '',
  areaCoveredHa: '',
  cost: '',
  notes: '',
  details: {},
};

/**
 * Schema base que valida los campos comunes (parcela, fecha, ejecutor) sin importar el task_type.
 * La validación de `details` se hace dinámica vía `buildDetailsSchema` y se compone en superRefine.
 */
const baseActivitySchema = customZ.object({
  plotId: customZ.uuid('Selecciona una parcela'),
  subPlotId: customZ.string().optional().default(''),
  taskTypeKey: customZ
    .string()
    .min(1, 'Selecciona un tipo de actividad'),
  performedAt: customZ
    .string()
    .min(1, 'La fecha es requerida'),
  performedByUserId: customZ.uuid('Selecciona quién ejecutó la labor'),
  areaCoveredHa: customZ.string().optional().default(''),
  cost: customZ.string().optional().default(''),
  notes: customZ.string().max(1000).optional().default(''),
  details: customZ.record(customZ.string(), customZ.any()).default({}),
});

/**
 * Construye un schema zod ad-hoc para los detalles EAV de un task_type específico.
 * Se compone como un `object` cuyas claves son los `detail_key` y los valores se validan
 * según `value_type`. Usado dentro de `superRefine` para no acoplar el form a un task_type.
 */
export const buildDetailsSchema = (detailSchemas: TaskTypeDetailSchemaResponse[]) => {
  const shape: Record<string, customZ.ZodTypeAny> = {};

  for (const ds of detailSchemas) {
    let field: customZ.ZodTypeAny;
    const widget = ds.validationRules?.widget;

    // Widget de hora: TEXT con regex HH:MM (independiente del valueType base).
    if (widget === 'time') {
      const timeField = customZ
        .string()
        .regex(/^\d{2}:\d{2}$/, 'Formato esperado HH:MM');
      field = ds.isRequired
        ? timeField.refine((v) => v.length > 0, 'Requerido')
        : timeField.optional();
      shape[ds.detailKey] = field;
      continue;
    }

    switch (ds.valueType) {
      case EDetailValueType.TEXT:
        field = customZ.string();
        if (ds.isRequired) field = (field as customZ.ZodString).min(1, 'Requerido');
        else field = field.optional();
        break;

      case EDetailValueType.NUMERIC: {
        const num = customZ.coerce.number({ message: 'Debe ser un número' });
        field = ds.isRequired
          ? num.refine((v) => !Number.isNaN(v), 'Requerido')
          : num.optional().nullable();
        break;
      }

      case EDetailValueType.DATE:
        field = customZ.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida');
        if (!ds.isRequired) field = field.optional();
        break;

      case EDetailValueType.BOOLEAN:
        field = customZ.coerce.boolean();
        if (!ds.isRequired) field = field.optional();
        break;

      case EDetailValueType.ENUM: {
        const opts = (ds.enumOptions ?? []) as [string, ...string[]];
        field = opts.length > 0 ? customZ.enum(opts) : customZ.string();
        if (ds.isRequired) field = (field as customZ.ZodTypeAny).refine(
          (v) => !!v,
          'Selecciona una opción',
        );
        else field = field.optional();
        break;
      }

      default:
        field = customZ.any().optional();
    }

    shape[ds.detailKey] = field;
  }

  return customZ.object(shape);
};

/**
 * Schema final con validación dinámica de detalles según el task_type seleccionado.
 * Llamar como `buildActivitySchema(currentTaskType?.detailSchemas ?? [])`.
 */
export const buildActivitySchema = (detailSchemas: TaskTypeDetailSchemaResponse[]) =>
  baseActivitySchema.superRefine((values, ctx) => {
    if (detailSchemas.length === 0) return;
    const detailsSchema = buildDetailsSchema(detailSchemas);
    const result = detailsSchema.safeParse(values.details);
    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue({
          ...issue,
          path: ['details', ...issue.path],
        });
      }
    }
  });
