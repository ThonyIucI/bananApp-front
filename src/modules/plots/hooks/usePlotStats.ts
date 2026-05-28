'use client';

import useRequest from '@/@common/hooks/useRequest';
import {
  getPlotStatsRequest,
  type PlotStatsFilters,
  type PlotStatsResponse,
} from '../services/plot.service';

/**
 * KPIs agregados de parcelas (cantidad y hectáreas totales).
 * Sin filtros agrega sobre toda la base (uso superadmin).
 */
export const usePlotStats = () => {
  const { loading, data, handler } = useRequest<PlotStatsResponse, [filters?: PlotStatsFilters]>(
    false,
    async (filters) => {
      const { data } = await getPlotStatsRequest(filters);
      return data;
    },
  );

  return { loading, data, handler };
};
