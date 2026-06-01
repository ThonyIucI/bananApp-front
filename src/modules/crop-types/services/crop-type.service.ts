import { apiClient } from '@/lib/api/client';
import type { TLifecycleType, TCropTypeKey } from '@/@common/constants/crop-types';

export interface CropTypeResponse {
  id: string;
  key: TCropTypeKey;
  label: string;
  lifecycleType: TLifecycleType;
  isActive: boolean;
}

export const listCropTypesRequest = () =>
  apiClient.get<CropTypeResponse[]>('/crop-types');
