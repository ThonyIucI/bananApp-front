import { useState, useCallback } from 'react';

export enum EGeolocationStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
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
}

export interface TGeolocationState {
  status: EGeolocationStatus;
  coords: TGeolocationCoords | null;
  error: EGeolocationError | null;
}

const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 0,
};

export const geolocationErrorLabels: Record<EGeolocationError, string> = {
  [EGeolocationError.PERMISSION_DENIED]: 'Permiso de ubicación denegado. Actívalo en la configuración de tu dispositivo.',
  [EGeolocationError.POSITION_UNAVAILABLE]: 'No se pudo obtener la ubicación. Verifica que el GPS esté activo.',
  [EGeolocationError.TIMEOUT]: 'La solicitud de ubicación tardó demasiado. Inténtalo de nuevo.',
  [EGeolocationError.UNSUPPORTED]: 'Tu dispositivo no soporta geolocalización.',
};

/**
 * Hook para capturar la ubicación GPS del dispositivo.
 * Requiere contexto seguro (HTTPS). El GPS puede no funcionar sin señal.
 */
export const useGeolocation = () => {
  const [state, setState] = useState<TGeolocationState>({
    status: EGeolocationStatus.IDLE,
    coords: null,
    error: null,
  });

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setState({
        status: EGeolocationStatus.ERROR,
        coords: null,
        error: EGeolocationError.UNSUPPORTED,
      });
      return;
    }

    setState({ status: EGeolocationStatus.LOADING, coords: null, error: null });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          status: EGeolocationStatus.SUCCESS,
          coords: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          },
          error: null,
        });
      },
      (err) => {
        const errorMap: Record<number, EGeolocationError> = {
          1: EGeolocationError.PERMISSION_DENIED,
          2: EGeolocationError.POSITION_UNAVAILABLE,
          3: EGeolocationError.TIMEOUT,
        };
        setState({
          status: EGeolocationStatus.ERROR,
          coords: null,
          error: errorMap[err.code] ?? EGeolocationError.POSITION_UNAVAILABLE,
        });
      },
      GEOLOCATION_OPTIONS,
    );
  }, []);

  return { ...state, request };
};
