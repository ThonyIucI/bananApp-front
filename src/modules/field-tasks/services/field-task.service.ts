import { apiClient } from '@/lib/api/client';
import type { TTaskTypeKey } from '@/@common/constants/task-types';
import type { EDetailValueType } from '@/@common/constants/task-types';

export type TDetailValueType = `${EDetailValueType}`;
import type { PaginatedResponse } from '@/@common/types/api.types';

export interface FieldTaskPlotRef {
  id: string;
  name: string;
}

export interface FieldTaskSubPlotRef {
  id: string;
  name: string;
}

export interface FieldTaskUserRef {
  id: string;
  fullName: string;
}

export interface FieldTaskTaskTypeRef {
  id: string;
  key: TTaskTypeKey;
  label: string;
}

/** Detail EAV decodificado que devuelve el backend. */
export interface FieldTaskDetailResponse {
  detailKey: string;
  label: string;
  valueType: TDetailValueType;
  /** Valor ya decodificado de la columna `value` según `valueType`. */
  value: string | number | boolean | null;
  /** Solo para valueType=enum: label legible de la opción con ese key. */
  optionLabel?: string | null;
}

export interface FieldTaskResponse {
  id: string;
  performedAt: string;
  /** Semana ISO derivada del `performedAt` — calculada en el backend, no almacenada. */
  week: number;
  areaCoveredHa: number | null;
  cost: number | null;
  laborDays: number | null;
  notes: string | null;
  localUuid: string | null;
  syncedAt: string | null;
  createdAt: string;
  updatedAt: string;
  plot: FieldTaskPlotRef;
  subPlot: FieldTaskSubPlotRef | null;
  taskType: FieldTaskTaskTypeRef;
  performedByUser: FieldTaskUserRef;
  details: FieldTaskDetailResponse[];
}

export interface FieldTaskFilters {
  subPlotId?: string;
  taskTypeKey?: TTaskTypeKey | string;
  performedByUserId?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

/** Un campo EAV tal como lo envía el frontend al backend. */
export interface FieldTaskDetailInput {
  detailKey: string;
  /** Valor JS; el backend valida y codifica según el `valueType` del schema. */
  value: string | number | boolean | null;
}

export interface CreateFieldTaskPayload {
  taskTypeKey: TTaskTypeKey | string;
  performedAt: string;
  performedByUserId: string;
  subPlotId?: string | null;
  areaCoveredHa?: number | null;
  cost?: number | null;
  laborDays?: number | null;
  notes?: string | null;
  localUuid?: string | null;
  details: FieldTaskDetailInput[];
}

export type UpdateFieldTaskPayload = Partial<Omit<CreateFieldTaskPayload, 'taskTypeKey'>>;

export interface ListFieldTasksResult {
  items: FieldTaskResponse[];
  total: number;
}

/** Listado de labores de una parcela. */
export const listFieldTasksRequest = (plotId: string, filters?: FieldTaskFilters) =>
  apiClient.get<PaginatedResponse<FieldTaskResponse>>(`/plots/${plotId}/field-tasks`, {
    params: filters,
  });

/** Detalle de una labor por id. */
export const getFieldTaskRequest = (id: string) =>
  apiClient.get<FieldTaskResponse>(`/field-tasks/${id}`);

/** Crear labor en una parcela. */
export const createFieldTaskRequest = (plotId: string, payload: CreateFieldTaskPayload) =>
  apiClient.post<FieldTaskResponse>(`/plots/${plotId}/field-tasks`, payload);

/** Actualizar una labor por id. */
export const updateFieldTaskRequest = (id: string, payload: UpdateFieldTaskPayload) =>
  apiClient.patch<FieldTaskResponse>(`/field-tasks/${id}`, payload);

/** Soft-delete de una labor por id. */
export const deleteFieldTaskRequest = (id: string) => apiClient.delete<void>(`/field-tasks/${id}`);
