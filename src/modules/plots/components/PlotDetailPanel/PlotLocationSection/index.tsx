'use client';

import { useEffect } from 'react';
import { MapPin, ScanLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CoordinatesDisplay } from '@/@common/components/CoordinatesDisplay';
import { useGeolocation, EGeolocationStatus, geolocationErrorLabels } from '@/@common/hooks/useGeolocation';
import { useGpsConfirm } from '@/@common/hooks/useGpsConfirm';
import { useUpdatePlot } from '../../../hooks/useUpdatePlot';
import type { PlotResponse } from '../../../services/plot.service';

interface PlotLocationSectionProps {
  plot: PlotResponse;
  canEdit: boolean;
  onPlotUpdated?: (plot: PlotResponse) => void;
}

/**
 * Sección del panel de detalle que muestra y permite re-capturar la ubicación GPS de la parcela.
 * La captura ejecuta un ciclo de muestreo de ~12 segundos para calcular un centroide preciso.
 */
export const PlotLocationSection = ({ plot, canEdit, onPlotUpdated }: PlotLocationSectionProps) => {
  const Geo = useGeolocation();
  const UpdatePlot = useUpdatePlot();
  const { confirmGps, gpsDialog } = useGpsConfirm();

  useEffect(() => {
    if (Geo.status !== EGeolocationStatus.SUCCESS || !Geo.coords) return;

    const applyUpdate = async () => {
      const ok = await confirmGps({
        currentLat: plot.latitude ?? null,
        currentLng: plot.longitude ?? null,
        newLat: Geo.coords!.latitude,
        newLng: Geo.coords!.longitude,
        newAccuracy: Geo.coords!.accuracy,
        newAltitude: Geo.coords!.altitude,
        sampleCount: Geo.sampleCount,
      });

      if (!ok) return;

      const result = await UpdatePlot.handler(plot.id, {
        latitude: parseFloat(Geo.coords!.latitude.toFixed(6)),
        longitude: parseFloat(Geo.coords!.longitude.toFixed(6)),
        altitude: Geo.coords!.altitude != null
          ? parseFloat(Geo.coords!.altitude.toFixed(2))
          : null,
      });
      if (result) onPlotUpdated?.(result);
    };

    applyUpdate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Geo.status]);

  const isSampling =
    Geo.status === EGeolocationStatus.LOADING || Geo.status === EGeolocationStatus.SAMPLING;
  const isUpdating = UpdatePlot.loading;

  return (
    <>
      <div className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-gray-600">Ubicación GPS</p>

        {plot.latitude != null && plot.longitude != null ? (
          <CoordinatesDisplay
            latitude={plot.latitude}
            longitude={plot.longitude}
            altitude={plot.altitude}
          />
        ) : (
          <p className="text-sm text-gray-500">Sin ubicación registrada</p>
        )}

        {Geo.status === EGeolocationStatus.SAMPLING && (
          <div className="flex flex-col gap-2 rounded-xl border border-dashed border-green-200 bg-green-50 px-4 py-3">
            <div className="flex items-center gap-2 text-green-700">
              <ScanLine className="h-4 w-4 shrink-0 animate-pulse" aria-hidden="true" />
              <span className="text-sm">
                {Geo.sampleCount > 0
                  ? `${Geo.sampleCount} muestra${Geo.sampleCount !== 1 ? 's' : ''} válida${Geo.sampleCount !== 1 ? 's' : ''}…`
                  : 'Filtrando señal GPS…'}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-green-100">
              <div
                className="h-full rounded-full bg-green-500 transition-all duration-300"
                style={{ width: `${Geo.progressPct}%` }}
              />
            </div>
          </div>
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
            disabled={isSampling || isUpdating}
            isLoading={isSampling || isUpdating}
            className="w-full"
          >
            <MapPin className="mr-2 h-4 w-4" />
            {plot.latitude != null ? 'Actualizar ubicación' : 'Capturar ubicación'}
          </Button>
        )}
      </div>

      {gpsDialog}
    </>
  );
};
