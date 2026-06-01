'use client';

import useRequest from '@/@common/hooks/useRequest';
import type { PaginatedResponse } from '@/@common/types/api.types';
import {
  listFieldTasksRequest,
  type FieldTaskFilters,
  type FieldTaskResponse,
} from '../services/field-task.service';

/**
 * Lista las labores de una parcela (`{ items, total }`).
 * Expone `onUpsert` y `onRemove` para sincronización optimista
 * tras crear, editar o eliminar sin re-fetch.
 */
export const useListFieldTasks = () => {
  const { loading, data, handler, setData } = useRequest<
    PaginatedResponse<FieldTaskResponse>,
    [plotId: string, filters?: FieldTaskFilters]
  >(false, async (plotId, filters) => {
    const { data } = await listFieldTasksRequest(plotId, filters);
    return data;
  });

  const onUpsert = (item: FieldTaskResponse) => {
    setData((prev) => {
      if (!prev) return { items: [item], total: 1, limit: 100, offset: 0 };
      const idx = prev.items.findIndex((x) => x.id === item.id);
      const items =
        idx >= 0
          ? prev.items.map((x) => (x.id === item.id ? item : x))
          : [item, ...prev.items];
      return { ...prev, items, total: idx >= 0 ? prev.total : prev.total + 1 };
    });
  };

  const onRemove = (id: string) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.filter((x) => x.id !== id),
        total: Math.max(0, prev.total - 1),
      };
    });
  };

  return { loading, data, handler, onUpsert, onRemove };
};
