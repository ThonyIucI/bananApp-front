'use client';

import useRequest from '@/@common/hooks/useRequest';
import {
  getFieldTaskRequest,
  type FieldTaskResponse,
} from '../services/field-task.service';

/**
 * Obtiene el detalle completo de una labor por id (incluye `details` EAV con valores).
 * Usar en paneles de detalle y al abrir el modal de edición.
 */
export const useGetFieldTask = () => {
  const { loading, data, handler } = useRequest<FieldTaskResponse, [id: string]>(
    false,
    async (id) => {
      const { data } = await getFieldTaskRequest(id);
      return data;
    },
  );

  return { loading, data, handler };
};
