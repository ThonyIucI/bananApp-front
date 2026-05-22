import { useState, useCallback, useRef } from 'react';

export enum EGeolocationStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SAMPLING = 'SAMPLING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export enum EGeolocationError {
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  POSITION_UNAVAILABLE = 'POSITION_UNAVAILABLE',
  TIMEOUT = 'TIMEOUT',
  UNSUPPORTED = 'UNSUPPORTED',
}

export interface TGeolocationCoords {
  latitude: number;
  longitude: number;
  accuracy: number;
  /** Altitude in meters above WGS84 ellipsoid, null if device does not report it. */
  altitude: number | null;
}

export interface TGeolocationState {
  status: EGeolocationStatus;
  coords: TGeolocationCoords | null;
  error: EGeolocationError | null;
  /** Number of valid samples collected during the current sampling session. */
  sampleCount: number;
  /** Sampling progress as a percentage (0–100). */
  progressPct: number;
}

const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 0,
};

/** Duration of the GPS sampling window in milliseconds. */
const SAMPLE_DURATION_MS = 12_000;

/** Maximum accepted accuracy (meters). Readings worse than this are discarded. */
export const MAX_ACCURACY_METERS = 30;

export const geolocationErrorLabels: Record<EGeolocationError, string> = {
  [EGeolocationError.PERMISSION_DENIED]: 'Permiso de ubicación denegado. Actívalo en la configuración de tu dispositivo.',
  [EGeolocationError.POSITION_UNAVAILABLE]: 'No se pudo obtener la ubicación. Verifica que el GPS esté activo.',
  [EGeolocationError.TIMEOUT]: 'La solicitud de ubicación tardó demasiado. Inténtalo de nuevo.',
  [EGeolocationError.UNSUPPORTED]: 'Tu dispositivo no soporta geolocalización.',
};

/**
 * Hook para capturar la ubicación GPS del dispositivo mediante un ciclo de muestreo.
 *
 * Flujo:
 * 1. LOADING — espera el primer permiso/señal GPS.
 * 2. SAMPLING — recoge muestras durante SAMPLE_DURATION_MS, descartando las que
 *    superen MAX_ACCURACY_METERS.
 * 3. SUCCESS — calcula el centroide (media aritmética) de las muestras válidas.
 * 4. ERROR — permiso denegado, GPS inactivo, o ninguna muestra válida recogida.
 *
 * Requiere contexto seguro (HTTPS o localhost).
 */
export const useGeolocation = () => {
  const [state, setState] = useState<TGeolocationState>({
    status: EGeolocationStatus.IDLE,
    coords: null,
    error: null,
    sampleCount: 0,
    progressPct: 0,
  });

  const cleanupRef = useRef<(() => void) | null>(null);

  const request = useCallback(() => {
    cleanupRef.current?.();
    cleanupRef.current = null;

    if (!navigator.geolocation) {
      setState({
        status: EGeolocationStatus.ERROR,
        coords: null,
        error: EGeolocationError.UNSUPPORTED,
        sampleCount: 0,
        progressPct: 0,
      });
      return;
    }

    const samples: TGeolocationCoords[] = [];
    const startTime = Date.now();
    let watchId: number;
    let finishTimer: ReturnType<typeof setTimeout>;
    let progressInterval: ReturnType<typeof setInterval>;

    setState({
      status: EGeolocationStatus.LOADING,
      coords: null,
      error: null,
      sampleCount: 0,
      progressPct: 0,
    });

    const cleanup = () => {
      clearInterval(progressInterval);
      clearTimeout(finishTimer);
      navigator.geolocation.clearWatch(watchId);
    };

    const finish = () => {
      cleanup();
      cleanupRef.current = null;

      if (samples.length === 0) {
        setState({
          status: EGeolocationStatus.ERROR,
          coords: null,
          error: EGeolocationError.POSITION_UNAVAILABLE,
          sampleCount: 0,
          progressPct: 0,
        });
        return;
      }

      const latitude = samples.reduce((sum, s) => sum + s.latitude, 0) / samples.length;
      const longitude = samples.reduce((sum, s) => sum + s.longitude, 0) / samples.length;
      const accuracy = samples.reduce((sum, s) => sum + s.accuracy, 0) / samples.length;
      const validAltitudes = samples.filter((s) => s.altitude != null).map((s) => s.altitude as number);
      const altitude = validAltitudes.length > 0
        ? validAltitudes.reduce((sum, a) => sum + a, 0) / validAltitudes.length
        : null;

      setState({
        status: EGeolocationStatus.SUCCESS,
        coords: { latitude, longitude, accuracy, altitude },
        error: null,
        sampleCount: samples.length,
        progressPct: 100,
      });
    };

    finishTimer = setTimeout(finish, SAMPLE_DURATION_MS);

    progressInterval = setInterval(() => {
      const pct = Math.min(99, Math.round(((Date.now() - startTime) / SAMPLE_DURATION_MS) * 100));
      setState((prev) => ({ ...prev, progressPct: pct }));
    }, 300);

    watchId = navigator.geolocation.watchPosition(
      (position) => {
        setState((prev) => ({
          ...prev,
          status:
            prev.status === EGeolocationStatus.LOADING
              ? EGeolocationStatus.SAMPLING
              : prev.status,
        }));

        if (position.coords.accuracy <= MAX_ACCURACY_METERS) {
          samples.push({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
          });
          setState((prev) => ({ ...prev, sampleCount: samples.length }));
        }
      },
      (err) => {
        cleanup();
        cleanupRef.current = null;
        const errorMap: Record<number, EGeolocationError> = {
          1: EGeolocationError.PERMISSION_DENIED,
          2: EGeolocationError.POSITION_UNAVAILABLE,
          3: EGeolocationError.TIMEOUT,
        };
        setState({
          status: EGeolocationStatus.ERROR,
          coords: null,
          error: errorMap[err.code] ?? EGeolocationError.POSITION_UNAVAILABLE,
          sampleCount: 0,
          progressPct: 0,
        });
      },
      GEOLOCATION_OPTIONS,
    );

    cleanupRef.current = cleanup;
  }, []);

  return { ...state, request };
};
