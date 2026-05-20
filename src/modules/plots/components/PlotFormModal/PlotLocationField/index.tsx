'use client';

import { LoaderCircle, MapPinOff } from 'lucide-react';
import { CoordinatesDisplay } from '@/@common/components/CoordinatesDisplay';
import { Button } from '@/components/ui/button';
import { EGeolocationStatus, geolocationErrorLabels } from '@/@common/hooks/useGeolocation';
import type { useGeolocation } from '@/@common/hooks/useGeolocation';

interface PlotLocationFieldProps {
  geo: ReturnType<typeof useGeolocation>;
}

/** Campo de ubicación GPS para el formulario de creación de parcela. */
export const PlotLocationField = ({ geo }: PlotLocationFieldProps) => {
  if (geo.status === EGeolocationStatus.LOADING || geo.status === EGeolocationStatus.IDLE) {
    return (
      <div className="flex min-h-18 items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500">
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        Obteniendo tu ubicación GPS…
      </div>
    );
  }

  if (geo.status === EGeolocationStatus.ERROR) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-4">
        <div className="flex items-center gap-2 text-red-600">
          <MapPinOff className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="text-sm">{geolocationErrorLabels[geo.error!]}</span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={geo.request}
          className="w-full"
        >
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <CoordinatesDisplay
        latitude={geo.coords!.latitude}
        longitude={geo.coords!.longitude}
        accuracy={geo.coords!.accuracy}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={geo.request}
        className="w-full"
      >
        Actualizar ubicación
      </Button>
    </div>
  );
};
