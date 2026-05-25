import { apiClient } from '@/lib/api/client';
import type {
  TTaskTypeKey,
  TDetailValueType,
} from '@/@common/constants/task-types';
import type { TCropTypeKey } from '@/@common/constants/crop-types';

export interface TaskTypeDetailSchemaResponse {
  id: string;
  detailKey: string;
  label: string;
  valueType: TDetailValueType;
  isRequired: boolean;
  enumOptions: string[] | null;
  /**
   * Hints opcionales del backend para el form dinámico.
   * `widget`: `'ribbon_color' | 'time' | undefined` — override del renderer por defecto.
   * `format`: `'HH:MM'` u otros formatos esperados.
   */
  validationRules: { widget?: 'ribbon_color' | 'time'; format?: string } | null;
  sortOrder: number;
}

export interface TaskTypeCropTypeRef {
  id: string;
  key: TCropTypeKey;
  label: string;
}

export interface TaskTypeResponse {
  id: string;
  key: TTaskTypeKey;
  label: string;
  isActive: boolean;
  detailSchemas: TaskTypeDetailSchemaResponse[];
  cropTypes: TaskTypeCropTypeRef[];
}

/**
 * Lista los task_types disponibles. Si se pasa `cropTypeKey`, filtra
 * a los task_types asociados a ese cultivo (pivot crop_type_task_type).
 */
export const listTaskTypesRequest = (cropTypeKey?: string) =>
  apiClient.get<TaskTypeResponse[]>('/task-types', {
    params: cropTypeKey ? { cropTypeKey } : undefined,
  });
