'use client';

import { useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CoordinatesDisplay } from '@/@common/components/CoordinatesDisplay';
import { useGeolocation, EGeolocationStatus, geolocationErrorLabels } from '@/@common/hooks/useGeolocation';
import { useConfirmModal } from '@/@common/hooks/useConfirmModal';
import { useUpdatePlot } from '../../../hooks/useUpdatePlot';
import type { PlotResponse } from '../../../services/plot.service';

interface PlotLocationSectionProps {
  plot: PlotResponse;
  canEdit: boolean;
  onPlotUpdated?: (plot: PlotResponse) => void;
}

/**
 * Sección del panel de detalle que muestra y permite re-capturar la ubicación GPS de la parcela.
 */
export const PlotLocationSection = ({ plot, canEdit, onPlotUpdated }: PlotLocationSectionProps) => {
  const Geo = useGeolocation();
  const UpdatePlot = useUpdatePlot();
  const { confirm, dialog } = useConfirmModal();

  useEffect(() => {
    if (Geo.status !== EGeolocationStatus.SUCCESS || !Geo.coords) return;

    const applyUpdate = async () => {
      const currentLat = plot.latitude != null ? plot.latitude.toFixed(6) : 'sin datos';
      const currentLng = plot.longitude != null ? plot.longitude.toFixed(6) : 'sin datos';
      const newLat = Geo.coords!.latitude.toFixed(6);
      const newLng = Geo.coords!.longitude.toFixed(6);

      const ok = await confirm({
        title: '¿Actualizar la ubicación?',
        description: `Actual: ${currentLat}, ${currentLng} → Nueva: ${newLat}, ${newLng}`,
        confirmLabel: 'Actualizar ubicación',
        variant: 'default',
      });

      if (!ok) return;

      const result = await UpdatePlot.handler(plot.id, {
        latitude: Geo.coords!.latitude,
        longitude: Geo.coords!.longitude,
      });
      if (result) onPlotUpdated?.(result);
    };

    applyUpdate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Geo.status]);

  const isCapturing = Geo.status === EGeolocationStatus.LOADING;

  return (
    <>
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Ubicación GPS</p>

        {plot.latitude != null && plot.longitude != null ? (
          <CoordinatesDisplay latitude={plot.latitude} longitude={plot.longitude} />
        ) : (
          <p className="text-sm text-gray-500">Sin ubicación registrada</p>
        )}

        {Geo.status === EGeolocationStatus.ERROR && (
          <p className="text-xs text-red-500">{geolocationErrorLabels[Geo.error!]}</p>
        )}

        {canEdit && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={Geo.request}
            disabled={isCapturing || UpdatePlot.loading}
            isLoading={isCapturing || UpdatePlot.loading}
            className="w-full"
          >
            <MapPin className="mr-2 h-4 w-4" />
            {plot.latitude != null ? 'Volver a capturar' : 'Capturar ubicación'}
          </Button>
        )}
      </div>

      {dialog}
    </>
  );
};
