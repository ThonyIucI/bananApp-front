'use client';

import { createPortal } from 'react-dom';
import { MapPin, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GpsConfirmModalProps {
  open: boolean;
  currentLat: number | null;
  currentLng: number | null;
  newLat: number;
  newLng: number;
  newAccuracy: number;
  newAltitude: number | null;
  sampleCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

const CoordBlock = ({
  label,
  lat,
  lng,
  highlight,
}: {
  label: string;
  lat: number | null;
  lng: number | null;
  highlight?: boolean;
}) => (
  <div
    className={`flex flex-col gap-1.5 rounded-2xl px-4 py-4 ${
      highlight
        ? 'border-2 border-green-500 bg-green-50'
        : 'border border-gray-200 bg-gray-50'
    }`}
  >
    <span
      className={`text-xs font-bold uppercase tracking-widest ${
        highlight ? 'text-green-700' : 'text-gray-400'
      }`}
    >
      {label}
    </span>

    {lat != null && lng != null ? (
      <div className="flex gap-0.5">
        <span
          className={`font-mono text-center text-2xl font-extrabold tabular-nums leading-tight w-full ${
            highlight ? 'text-green-900' : 'text-gray-500'
          }`}
        >
          {lat.toFixed(6)}, {lng.toFixed(6)}
        </span>
      </div>
    ) : (
      <span className="text-base text-gray-400 italic">Sin datos</span>
    )}
  </div>
);

/**
 * Modal de confirmación accesible para actualizar coordenadas GPS.
 * Diseñado para agricultores con baja visión o en exterior con luz solar directa:
 * números grandes, alto contraste, botones de toque amplio.
 */
export const GpsConfirmModal = ({
  open,
  currentLat,
  currentLng,
  newLat,
  newLng,
  newAccuracy,
  newAltitude,
  sampleCount,
  onConfirm,
  onCancel,
}: GpsConfirmModalProps) => {
  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gps-confirm-title"
      className="fixed inset-0 z-60 flex items-end justify-center sm:items-center"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)' }}
    >
      <div
        className="w-full rounded-t-3xl sm:rounded-3xl sm:max-w-sm bg-white shadow-2xl"
        style={{ animation: 'modal-in 200ms cubic-bezier(0.23,1,0.32,1) both' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100">
            <MapPin className="h-6 w-6 text-green-700" aria-hidden="true" />
          </div>
          <div>
            <h2 id="gps-confirm-title" className="text-lg font-bold text-gray-900">
              ¿Actualizar ubicación?
            </h2>
            <p className="text-sm text-gray-500">Revisa los datos antes de confirmar</p>
          </div>
        </div>

        {/* Coordinate comparison */}
        <div className="space-y-3 px-6 py-5">

          {/* Accuracy + altitude + samples badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
              Precisión ±{Math.round(newAccuracy)} m
            </span>
            {newAltitude != null && (
              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
                {Math.round(newAltitude)} m s.n.m.
              </span>
            )}
            {sampleCount > 0 && (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600">
                {sampleCount} muestra{sampleCount !== 1 ? 's' : ''} promediada{sampleCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <CoordBlock label="Ubicación actual" lat={currentLat} lng={currentLng} />

          <div className="flex items-center justify-center" aria-hidden="true">
            <ArrowRight className="h-5 w-5 text-gray-400" />
          </div>

          <CoordBlock label="Nueva ubicación" lat={newLat} lng={newLng} highlight />

        </div>

        {/* Actions — full-width stacked, large touch targets */}
        <div className="flex flex-col-reverse sm:flex-row gap-3 border-t border-gray-100 px-6 pb-6 pt-4">

          {/* Cambiamos el orden: Cancelar va primero ahora */}
          <Button
            onClick={onCancel}
            variant="outline"
            size='xl'
            className="w-full sm:flex-1 rounded-2xl border-2 border-gray-200 text-base font-semibold text-gray-700"
          >
            Cancelar
          </Button>

          <Button
            onClick={onConfirm}
            size='xl'
            className="w-full sm:flex-1 rounded-2xl bg-green-600 text-base font-bold text-white hover:bg-green-700 active:bg-green-800"
          >
            <CheckCircle className="h-4 w-4 font-bold text-white" />
            Sí, actualizar ubicación
          </Button>

        </div>
      </div>
    </div>,
    document.getElementById('overlays') as HTMLElement,
  );
};
