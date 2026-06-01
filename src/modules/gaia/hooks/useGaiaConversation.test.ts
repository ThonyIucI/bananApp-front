import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useGaiaConversation } from './useGaiaConversation';

vi.mock('../services/gaia.service', () => ({
  sendGaiaMessageRequest: vi.fn().mockResolvedValue({
    data: { reply: { text: 'Hola!' }, queryId: 'q-1', usage: { remaining: 9 } },
  }),
}));

vi.mock('./useSubmitGaiaFeedback', () => ({
  useSubmitGaiaFeedback: () => ({ handler: vi.fn().mockResolvedValue(true) }),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const STORAGE_KEY = (userId: string) => `gaia_chat_${userId}_v1`;

describe('useGaiaConversation — clave de localStorage', () => {
  beforeEach(() => localStorage.clear());

  it('lee mensajes desde la clave con userId incluido', () => {
    const stored = [{ id: 'msg-1', role: 'user', text: 'Hola', error: false }];
    localStorage.setItem(STORAGE_KEY('user-abc'), JSON.stringify(stored));

    const { result } = renderHook(() => useGaiaConversation('free', 'user-abc'));

    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0].text).toBe('Hola');
  });

  it('no mezcla mensajes de distintos usuarios', () => {
    localStorage.setItem(STORAGE_KEY('user-abc'), JSON.stringify([
      { id: '1', role: 'user', text: 'Mensaje de abc', error: false },
    ]));
    localStorage.setItem(STORAGE_KEY('user-xyz'), JSON.stringify([
      { id: '2', role: 'user', text: 'Mensaje de xyz', error: false },
    ]));

    const { result } = renderHook(() => useGaiaConversation('free', 'user-abc'));
    expect(result.current.messages.every((m) => m.text === 'Mensaje de abc')).toBe(true);
  });

  it('clearChat elimina la clave con userId del localStorage', () => {
    localStorage.setItem(STORAGE_KEY('user-abc'), JSON.stringify([
      { id: '1', role: 'user', text: 'algo', error: false },
    ]));

    const { result } = renderHook(() => useGaiaConversation('free', 'user-abc'));
    act(() => result.current.clearChat());

    expect(localStorage.getItem(STORAGE_KEY('user-abc'))).toBeNull();
  });

  it('appendCallSummary añade mensaje con role call-summary', () => {
    const { result } = renderHook(() => useGaiaConversation('free', 'user-1'));
    act(() => {
      result.current.appendCallSummary({ transcript: 'Regué la parcela A', durationSeconds: 45 });
    });
    const last = result.current.messages.at(-1);
    expect(last?.role).toBe('call-summary');
    expect(last?.callDuration).toBe(45);
    expect(last?.callTranscript).toBe('Regué la parcela A');
  });
});
