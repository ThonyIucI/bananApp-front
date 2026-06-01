import { io, type Socket } from 'socket.io-client';
import { EGaiaLiveEvent } from '../types/gaia-live.types';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

/** Crea y retorna un socket conectado al namespace /gaia-live con el JWT del usuario. */
export const createGaiaLiveSocket = (token: string): Socket =>
  io(`${BACKEND_URL}/gaia-live`, {
    auth: { token },
    transports: ['websocket'],
    autoConnect: true,
  });

export { EGaiaLiveEvent };
