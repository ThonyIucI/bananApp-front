'use client';

import { toast } from 'sonner';
import useRequest from '@/@common/hooks/useRequest';
import { deleteFieldTaskRequest } from '../services/field-task.service';

export const useDeleteFieldTask = () => {
  const { loading, handler } = useRequest<void, [id: string]>(
    false,
    async (id) => {
      await deleteFieldTaskRequest(id);
      toast.success('Labor eliminada');
    },
  );

  return { loading, handler };
};
