'use client';

import { LoaderCircle, MapPinOff, ScanLine } from 'lucide-react';
import { CoordinatesDisplay } from '@/@common/components/CoordinatesDisplay';
import { Button } from '@/components/ui/button';
import { EGeolocationStatus, geolocationErrorLabels, MAX_ACCURACY_METERS } from '@/@common/hooks/useGeolocation';
import type { useGeolocation } from '@/@common/hooks/useGeolocation';

interface PlotLocationFieldProps {
  geo: ReturnType<typeof useGeolocation>;
}

/** Campo de ubicación GPS para el formulario de creación de parcela. */
export const PlotLocationField = ({ geo }: PlotLocationFieldProps) => {
  if (geo.status === EGeolocationStatus.IDLE || geo.status === EGeolocationStatus.LOADING) {
    return (
      <div className="flex min-h-18 items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500">
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        Esperando señal GPS…
      </div>
    );
  }

  if (geo.status === EGeolocationStatus.SAMPLING) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-dashed border-green-200 bg-green-50 px-4 py-4">
        <div className="flex items-center gap-2 text-green-700">
          <ScanLine className="h-4 w-4 shrink-0 animate-pulse" aria-hidden="true" />
          <span className="text-sm font-medium">
            Capturando muestras GPS… {geo.sampleCount > 0 ? `${geo.sampleCount} válida${geo.sampleCount !== 1 ? 's' : ''}` : 'filtrando señal…'}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-green-100">
          <div
            className="h-full rounded-full bg-green-500 transition-all duration-300"
            style={{ width: `${geo.progressPct}%` }}
          />
        </div>
        <p className="text-xs text-green-600">
          Solo se conservan lecturas con precisión ≤ {MAX_ACCURACY_METERS} m para calcular la posición final.
        </p>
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
        altitude={geo.coords!.altitude}
      />
      {geo.sampleCount > 0 && (
        <p className="text-center text-xs text-green-600">
          Promedio de {geo.sampleCount} muestra{geo.sampleCount !== 1 ? 's' : ''} válida{geo.sampleCount !== 1 ? 's' : ''}
        </p>
      )}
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
