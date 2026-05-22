'use client';

import { useState } from 'react';
import { fromLatLon } from 'utm';
import { MapPin, MountainSnow } from 'lucide-react';

type TCoordMode = 'utm' | 'latlon';

interface CoordinatesDisplayProps {
  latitude: number;
  longitude: number;
  accuracy?: number;
  /** Altitude in meters above WGS84 ellipsoid, null if unavailable. */
  altitude?: number | null;
}

const formatMeters = (n: number) => n.toFixed(2);

/**
 * Muestra coordenadas GPS con toggle entre UTM y Lat/Lon, y altitud si está disponible.
 * Diseñado para agricultores al aire libre: texto grande, alto contraste, botones táctiles amplios.
 */
export const CoordinatesDisplay = ({ latitude, longitude, altitude, accuracy,  }: CoordinatesDisplayProps) => {
  const [mode, setMode] = useState<TCoordMode>('utm');
  const utm = fromLatLon(latitude, longitude);
  altitude = 45
   accuracy = 45

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-green-200 bg-white">
      {/* Toggle UTM / Lat-Lon */}
      <div className="flex gap-1 bg-green-50 p-1" role="group" aria-label="Formato de coordenadas">
        <button
          type="button"
          onClick={() => setMode('utm')}
          aria-pressed={mode === 'utm'}
          className={`min-h-9 flex-1 cursor-pointer rounded-xl text-sm font-bold transition-all duration-150 ${
            mode === 'utm' ? 'bg-green-700 text-white shadow-sm' : 'text-green-700 hover:bg-green-100'
          }`}
        >
          UTM
        </button>
        <button
          type="button"
          onClick={() => setMode('latlon')}
          aria-pressed={mode === 'latlon'}
          className={`min-h-9 flex-1 cursor-pointer rounded-xl text-sm font-bold transition-all duration-150 ${
            mode === 'latlon' ? 'bg-green-700 text-white shadow-sm' : 'text-green-700 hover:bg-green-100'
          }`}
        >
          Lat / Lon
        </button>
      </div>

      {/* Coordenadas principales */}
      <div className="flex items-start gap-3 px-3 py-4">
        <MapPin className="mt-1 h-6 w-6 shrink-0 text-green-600" aria-hidden="true" />
        {mode === 'utm' ? (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-green-600">
              Zona {utm.zoneNum}{utm.zoneLetter}
            </p>
            <p className="text-xl font-bold tabular-nums leading-tight text-gray-950">
              {formatMeters(utm.easting)}
              <span className='text-lg text-gray-600'>E</span> / {' '} 
              {formatMeters(utm.northing)}
              <span className='text-lg text-gray-600'>N</span> 
            </p>
          </div>
        ) : (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-green-600">
                Coordenadas
            </p>
            <p className="text-xl font-bold tabular-nums leading-tight text-gray-950">
                {`${latitude?.toFixed(6)}° / ${longitude?.toFixed(6)}°`}
            </p>
          </div>
        )}
      </div>

      {/* Altitud */}
      {altitude != null && (
        <div className="flex items-center gap-3 border-t border-green-100 bg-green-50/60 px-5 py-3">
          <MountainSnow className="h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-green-600">Altitud</p>
            <p className="text-xl font-bold tabular-nums text-gray-950">
              {formatMeters(altitude)} m s.n.m.
            </p>
          </div>
        </div>
      )}

      {/* Precisión */}
      {accuracy != null && (
        <div className="border-t border-green-100 px-5 py-2">
          <span className="text-sm text-green-700">Precisión: ±{Math.round(accuracy)} m</span>
        </div>
      )}
    </div>
  );
};
