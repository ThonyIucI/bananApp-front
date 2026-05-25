'use client';

import useRequest from '@/@common/hooks/useRequest';
import { listCropTypesRequest } from '../services/crop-type.service';

/**
 * Lista los cultivos activos del catálogo (`crop_types`).
 * Catálogo controlado por backend; se asume cardinalidad baja, sin paginar.
 */
export const useListCropTypes = () => {
  const { loading, data, handler } = useRequest(false, async () => {
    const { data } = await listCropTypesRequest();
    return data;
  });

  return { loading, data, handler };
};
