import { apiClient } from '@/lib/api/client';
import type { TTaskTypeKey } from '@/@common/constants/task-types';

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

export interface FieldTaskDetailResponse {
  id: string;
  detailKey: string;
  valueText: string | null;
  valueNumeric: number | null;
  valueDate: string | null;
  valueBoolean: boolean | null;
}

export interface FieldTaskResponse {
  id: string;
  performedAt: string;
  areaCoveredHa: number | null;
  cost: number | null;
  notes: string | null;
  localUuid: string | null;
  syncedAt: string | null;
  createdAt: string;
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

export interface FieldTaskDetailPayload {
  detailKey: string;
  valueText?: string | null;
  valueNumeric?: number | null;
  valueDate?: string | null;
  valueBoolean?: boolean | null;
}

export interface CreateFieldTaskPayload {
  taskTypeKey: TTaskTypeKey | string;
  performedAt: string;
  performedByUserId: string;
  subPlotId?: string | null;
  areaCoveredHa?: number | null;
  cost?: number | null;
  notes?: string | null;
  localUuid?: string | null;
  details: FieldTaskDetailPayload[];
}

export interface UpdateFieldTaskPayload {
  subPlotId?: string | null;
  performedAt?: string;
  areaCoveredHa?: number | null;
  cost?: number | null;
  notes?: string | null;
  details?: FieldTaskDetailPayload[];
}

export interface ListFieldTasksResult {
  items: FieldTaskResponse[];
  total: number;
}

/** Listado de labores de una parcela. */
export const listFieldTasksRequest = (plotId: string, filters?: FieldTaskFilters) =>
  apiClient.get<ListFieldTasksResult>(`/plots/${plotId}/field-tasks`, {
    params: filters,
  });

/** Detalle de una labor por id. */
export const getFieldTaskRequest = (id: string) =>
  apiClient.get<FieldTaskResponse>(`/field-tasks/${id}`);

/** Crear labor en una parcela. */
export const createFieldTaskRequest = (
  plotId: string,
  payload: CreateFieldTaskPayload,
) =>
  apiClient.post<FieldTaskResponse>(`/plots/${plotId}/field-tasks`, payload);

/** Actualizar una labor por id. */
export const updateFieldTaskRequest = (
  id: string,
  payload: UpdateFieldTaskPayload,
) => apiClient.patch<FieldTaskResponse>(`/field-tasks/${id}`, payload);

/** Soft-delete de una labor por id. */
export const deleteFieldTaskRequest = (id: string) =>
  apiClient.delete<void>(`/field-tasks/${id}`);
