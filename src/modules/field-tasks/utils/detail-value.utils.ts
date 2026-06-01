import { EDetailValueType } from '@/@common/constants/task-types';

/**
 * Convierte el valor crudo que devuelve el form al tipo JS nativo
 * que espera el backend según el `valueType` del schema.
 *
 * Los inputs HTML siempre emiten strings; esta función es el único
 * punto donde se hace la conversión, de forma explícita por tipo.
 */
export const parseDetailValue = (
  valueType: EDetailValueType,
  raw: string | number | boolean | null | undefined,
): string | number | boolean | null => {
  if (raw === '' || raw === null || raw === undefined) return null;

  switch (valueType) {
    case EDetailValueType.NUMERIC:
      return Number(raw);
    case EDetailValueType.BOOLEAN:
      return Boolean(raw);
    default:
      return String(raw);
  }
};
