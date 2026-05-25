'use client';

import useRequest from '@/@common/hooks/useRequest';
import {
  listTaskTypesRequest,
  type TaskTypeResponse,
} from '../services/task-type.service';

/**
 * Lista los `task_types` activos. Si se pasa `cropTypeKey`, filtra a las labores
 * aplicables a ese cultivo (pivot crop_type_task_type). Sin filtro devuelve todos.
 * Se asume cardinalidad baja del catálogo (sin paginación).
 */
export const useListTaskTypes = () => {
  const { loading, data, handler } = useRequest<TaskTypeResponse[], [cropTypeKey?: string]>(
    false,
    async (cropTypeKey) => {
      const { data } = await listTaskTypesRequest(cropTypeKey);
      return data;
    },
  );

  return { loading, data, handler };
};
