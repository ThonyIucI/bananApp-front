'use client';

import { toast } from 'sonner';
import useRequest from '@/@common/hooks/useRequest';
import {
  createFieldTaskRequest,
  type CreateFieldTaskPayload,
  type FieldTaskResponse,
} from '../services/field-task.service';

export const useCreateFieldTask = () => {
  const { loading, handler } = useRequest<
    FieldTaskResponse,
    [plotId: string, payload: CreateFieldTaskPayload]
  >(false, async (plotId, payload) => {
    const { data } = await createFieldTaskRequest(plotId, payload);
    toast.success(`Labor "${data.taskType.label}" registrada`);
    return data;
  });

  return { loading, handler };
};
