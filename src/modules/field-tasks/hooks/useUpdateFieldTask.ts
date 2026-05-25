'use client';

import { toast } from 'sonner';
import useRequest from '@/@common/hooks/useRequest';
import {
  updateFieldTaskRequest,
  type UpdateFieldTaskPayload,
  type FieldTaskResponse,
} from '../services/field-task.service';

export const useUpdateFieldTask = () => {
  const { loading, handler } = useRequest<
    FieldTaskResponse,
    [id: string, payload: UpdateFieldTaskPayload]
  >(false, async (id, payload) => {
    const { data } = await updateFieldTaskRequest(id, payload);
    toast.success('Labor actualizada');
    return data;
  });

  return { loading, handler };
};
