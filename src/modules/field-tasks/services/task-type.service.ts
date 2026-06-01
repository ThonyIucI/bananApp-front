import { apiClient } from '@/lib/api/client';
import type { TTaskTypeKey, EDetailValueType } from '@/@common/constants/task-types';

/** Opción de un campo ENUM — valor estable `key` + texto visible `label`. */
export interface TaskTypeDetailOptionResponse {
  key: string;
  label: string;
  sortOrder: number;
}

export interface TaskTypeDetailSchemaResponse {
  id: string;
  detailKey: string;
  label: string;
  valueType: EDetailValueType;
  isRequired: boolean;
  /** Opciones disponibles cuando `valueType === 'enum'`. Vacío en otros casos. */
  options: TaskTypeDetailOptionResponse[];
  /**
   * Hints opcionales del backend para el form dinámico.
   * `widget`: `'ribbon_color' | 'time' | 'input_select'` — override del renderer por defecto.
   * `format`: formato esperado, e.g. `'HH:MM'`.
   */
  validationRules: { widget?: 'ribbon_color' | 'time' | 'input_select'; format?: string; min?: number } | null;
  sortOrder: number;
}

export interface TaskTypeResponse {
  id: string;
  key: TTaskTypeKey;
  label: string;
  isActive: boolean;
  /** Schemas ordenados por `sortOrder`. */
  detailSchemas: TaskTypeDetailSchemaResponse[];
}

/**
 * Lista los task_types activos. Si se pasa `cropTypeKey`, filtra
 * a los task_types asociados a ese cultivo (pivot crop_type_task_type).
 * Sin filtro devuelve todos.
 */
export const listTaskTypesRequest = (cropTypeKey?: string) =>
  apiClient.get<TaskTypeResponse[]>('/task-types', {
    params: cropTypeKey ? { cropTypeKey } : undefined,
  });
