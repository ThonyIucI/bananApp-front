import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';

// --- socket.io-client mock ---
const mockSocketEmit = vi.fn();
const mockSocketDisconnect = vi.fn();
const mockSocketOn = vi.fn();

vi.mock('socket.io-client', () => ({
  io: vi.fn(() => ({
    on: mockSocketOn,
    emit: mockSocketEmit,
    disconnect: mockSocketDisconnect,
  })),
}));

// --- AudioContext mock ---
const mockCaptureCtxClose = vi.fn().mockResolvedValue(undefined);
const mockPlaybackCtxClose = vi.fn().mockResolvedValue(undefined);

let audioCtxCallCount = 0;
vi.stubGlobal('AudioContext', vi.fn(() => {
  audioCtxCallCount++;
  const close = audioCtxCallCount % 2 === 1 ? mockPlaybackCtxClose : mockCaptureCtxClose;
  return {
    close,
    sampleRate: 24000,
    createBuffer: vi.fn().mockReturnValue({ copyToChannel: vi.fn() }),
    createBufferSource: vi.fn().mockReturnValue({ connect: vi.fn(), start: vi.fn(), set onended(v: unknown) { void v; } }),
    createMediaStreamSource: vi.fn().mockReturnValue({ connect: vi.fn() }),
    createScriptProcessor: vi.fn().mockReturnValue({ connect: vi.fn(), disconnect: vi.fn(), set onaudioprocess(v: unknown) { void v; } }),
    destination: {},
  };
}));

// --- navigator.mediaDevices mock ---
const mockGetUserMedia = vi.fn().mockResolvedValue({
  getTracks: () => [{ stop: vi.fn() }],
});

Object.defineProperty(global.navigator, 'mediaDevices', {
  value: { getUserMedia: mockGetUserMedia },
  configurable: true,
  writable: true,
});

import { useGaiaLive } from './useGaiaLive';
import { EGaiaLiveEvent } from '../types/gaia-live.types';

const triggerSocketEvent = (event: string, payload?: unknown) => {
  const calls = mockSocketOn.mock.calls as [string, (p: unknown) => void][];
  const handler = calls.find(([e]) => e === event)?.[1];
  handler?.(payload);
};

describe('useGaiaLive', () => {
  beforeEach(() => {
    mockSocketEmit.mockClear();
    mockSocketDisconnect.mockClear();
    mockSocketOn.mockClear();
    mockPlaybackCtxClose.mockClear();
    mockGetUserMedia.mockClear();
    audioCtxCallCount = 0;
  });

  describe('stop()', () => {
    it('emite live:end al socket', async () => {
      const { result } = renderHook(() => useGaiaLive('token-abc'));

      await act(async () => { await result.current.start(); });

      act(() => result.current.stop());

      expect(mockSocketEmit).toHaveBeenCalledWith(EGaiaLiveEvent.END);
    });

    it('llama a disconnect en el socket', async () => {
      const { result } = renderHook(() => useGaiaLive('token-abc'));

      await act(async () => { await result.current.start(); });

      act(() => result.current.stop());

      expect(mockSocketDisconnect).toHaveBeenCalled();
    });

    it('cierra el AudioContext de playback', async () => {
      const { result } = renderHook(() => useGaiaLive('token-abc'));

      await act(async () => { await result.current.start(); });

      act(() => result.current.stop());

      expect(mockPlaybackCtxClose).toHaveBeenCalled();
    });

    it('no lanza si se llama sin start previo', () => {
      const { result } = renderHook(() => useGaiaLive('token-abc'));
      expect(() => act(() => result.current.stop())).not.toThrow();
    });
  });

  describe('estado de conexión', () => {
    it('isConnected es false antes de conectar', () => {
      const { result } = renderHook(() => useGaiaLive('token-abc'));
      expect(result.current.isConnected).toBe(false);
    });

    it('isConnected pasa a true al dispararse el evento connect', async () => {
      const { result } = renderHook(() => useGaiaLive('token-abc'));
      await act(async () => { await result.current.start(); });
      await act(async () => { await triggerSocketEvent('connect'); });
      expect(result.current.isConnected).toBe(true);
    });
  });

  describe('pendingAction', () => {
    it('setea pendingAction al recibir live:pending_action', async () => {
      const { result } = renderHook(() => useGaiaLive('token-abc'));
      await act(async () => { await result.current.start(); });

      const action = { tool: 'register_field_task', payload: { plotId: 'p1' }, humanSummary: 'Riego' };
      act(() => triggerSocketEvent(EGaiaLiveEvent.PENDING_ACTION, action));

      expect(result.current.pendingAction).toMatchObject({ humanSummary: 'Riego' });
    });

    it('cancelAction limpia pendingAction y emite texto "Cancelado"', async () => {
      const { result } = renderHook(() => useGaiaLive('token-abc'));
      await act(async () => { await result.current.start(); });

      act(() => triggerSocketEvent(EGaiaLiveEvent.PENDING_ACTION, {
        tool: 'register_field_task', payload: {}, humanSummary: 'Test',
      }));

      act(() => result.current.cancelAction());

      expect(result.current.pendingAction).toBeNull();
      expect(mockSocketEmit).toHaveBeenCalledWith(EGaiaLiveEvent.TEXT, { text: 'Cancelado' });
    });
  });
});
