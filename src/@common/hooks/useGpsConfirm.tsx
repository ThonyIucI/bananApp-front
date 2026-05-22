'use client';

import { useState, useCallback } from 'react';
import { GpsConfirmModal } from '@/@common/components/modals/GpsConfirmModal';

interface GpsConfirmOptions {
  currentLat: number | null;
  currentLng: number | null;
  newLat: number;
  newLng: number;
  newAccuracy: number;
  newAltitude: number | null;
  sampleCount: number;
}

interface GpsDialogState extends GpsConfirmOptions {
  open: boolean;
  resolve?: (value: boolean) => void;
}

const CLOSED: GpsDialogState = {
  open: false,
  currentLat: null,
  currentLng: null,
  newLat: 0,
  newLng: 0,
  newAccuracy: 0,
  newAltitude: null,
  sampleCount: 0,
};

/**
 * Promise-based GPS coordinate confirmation dialog.
 * Designed for elderly farmers outdoors: large numbers, high contrast, full-width buttons.
 * Usage: `const ok = await confirmGps({ currentLat, currentLng, newLat, newLng, newAccuracy, sampleCount })`.
 * Render `{gpsDialog}` in JSX to mount the portal.
 */
export const useGpsConfirm = () => {
  const [state, setState] = useState<GpsDialogState>(CLOSED);

  const confirmGps = useCallback(
    (opts: GpsConfirmOptions): Promise<boolean> =>
      new Promise((resolve) => {
        setState({ ...opts, open: true, resolve });
      }),
    [],
  );

  const handleConfirm = () => {
    state.resolve?.(true);
    setState(CLOSED);
  };

  const handleCancel = () => {
    state.resolve?.(false);
    setState(CLOSED);
  };

  const gpsDialog = (
    <GpsConfirmModal
      open={state.open}
      currentLat={state.currentLat}
      currentLng={state.currentLng}
      newLat={state.newLat}
      newLng={state.newLng}
      newAccuracy={state.newAccuracy}
      newAltitude={state.newAltitude}
      sampleCount={state.sampleCount}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );

  return { confirmGps, gpsDialog };
};
