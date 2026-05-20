'use client';

import { MapPin } from 'lucide-react';

interface CoordinatesDisplayProps {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

/**
 * Muestra coordenadas GPS en texto grande accesible con ícono de mapa.
 * Diseñado para agricultores con baja visión.
 */
export const CoordinatesDisplay = ({ latitude, longitude, accuracy }: CoordinatesDisplayProps) => (
  <div className="flex flex-col items-center gap-1 rounded-xl bg-green-50 px-4 py-3" aria-label={`Ubicación: latitud ${latitude}, longitud ${longitude}`}>
    <div className="flex items-center gap-2 text-green-700">
      <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="text-2xl font-bold tabular-nums">
        {latitude.toFixed(6)}, {longitude.toFixed(6)}
      </span>
    </div>
    {accuracy != null && (
      <span className="text-xs text-green-600">Precisión: ±{Math.round(accuracy)} m</span>
    )}
  </div>
);
