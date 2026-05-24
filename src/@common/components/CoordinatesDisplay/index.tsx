'use client';

import { fromLatLon } from 'utm';
import { MapPin, MountainSnow } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';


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
export const CoordinatesDisplay = ({ latitude, longitude, altitude, accuracy, }: CoordinatesDisplayProps) => {
  const utm = fromLatLon(latitude, longitude);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-300 bg-white">
      {/* Toggle UTM / Lat-Lon */}
      <Tabs defaultValue="utm">
        <TabsList className='w-full min-h-11'>
          <TabsTrigger value="utm">     UTM</TabsTrigger>
          <TabsTrigger value="latllon">  Lat / Lon</TabsTrigger>
        </TabsList>
        <TabsContent value="utm">
          <div className="flex items-start gap-3 px-3 py-4">
            <MapPin className="mt-1 h-6 w-6 shrink-0 text-gray-600" aria-hidden="true" />
              <div className='w-full'>
                <p className="w-full flex items-center justify-between mb-1 text-xs font-semibold tracking-wide text-gray-600">
                  <span className='uppercase'>Zona {utm.zoneNum}{utm.zoneLetter}</span>
                  {accuracy && <Badge variant={'outline'}>Precisión: ±{Math.round(accuracy)} m</Badge>}
                </p>
              <p className="text-lg font-bold tabular-nums leading-tight text-gray-950">
                {formatMeters(utm.easting)}
                <span className='text-sm text-gray-600'>E</span>
                <span className='text-gray-500 mx-1'>|</span>
                {formatMeters(utm.northing)}
                <span className='text-sm text-gray-600'>N</span>
              </p>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="latllon">
          <div className="flex items-start gap-3 px-3 py-4">
            <MapPin className="mt-1 h-6 w-6 shrink-0 text-gray-600" aria-hidden="true" />
            <div className='w-full'>
              <p className="w-full flex items-center justify-between mb-1 text-xs font-semibold tracking-wide text-gray-600">
               <span className='uppercase'>Coordenadas</span> 
                {accuracy && <Badge variant={'outline'}>Precisión: ±{Math.round(accuracy)} m</Badge>}
              </p>
              <p className="text-lg font-bold tabular-nums leading-tight text-gray-950">
                {latitude?.toFixed(6)}°
                <span className='text-gray-500 mx-1'>|</span>
                {longitude?.toFixed(6)}°
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Altitud */}
      {altitude != null && (
        <div className="flex items-center gap-3 border-t border-gray-200 px-3 py-3">
          <MountainSnow className="h-5 w-5 shrink-0 text-gray-600" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">Altitud</p>
            <p className="text-lg font-bold tabular-nums text-gray-950">
              {formatMeters(altitude)}  <span className='text-sm text-gray-600'>m.s.n.m.</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
