'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import useRequest from '@/@common/hooks/useRequest';
import { generateId } from '@/@common/utils/id';
import { sendGaiaMessageRequest } from '../services/gaia.service';
import { useSubmitGaiaFeedback } from './useSubmitGaiaFeedback';
import { GAIA_PLAN_LIMITS, type TGaiaPlan } from '../constants';
import type { IGaiaHistoryMessage } from '../services/gaia.service';

const buildStorageKey = (userId: string) => `gaia_chat_${userId}_v1`;

const QUOTA_EXCEEDED_MESSAGE =
  'Has alcanzado tu límite diario de interacciones con GaIA. Actualiza tu plan para continuar.';

export type TGaiaQueryFeedback = 'HELPFUL' | 'NOT_HELPFUL';

export interface ILocalGaiaMessage {
  id: string;
  role: IGaiaHistoryMessage['role'] | 'call-summary';
  text: string;
  queryId?: string | null;
  feedback?: TGaiaQueryFeedback;
  error?: boolean;
  /** Solo para role === 'call-summary' */
  callDuration?: number;
  callTranscript?: string;
}

const readStorage = (userId: string): ILocalGaiaMessage[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(buildStorageKey(userId));
    return raw ? (JSON.parse(raw) as ILocalGaiaMessage[]) : [];
  } catch {
    return [];
  }
};

const writeStorage = (userId: string, messages: ILocalGaiaMessage[]) => {
  try {
    localStorage.setItem(buildStorageKey(userId), JSON.stringify(messages));
  } catch {
    // Storage quota exceeded — not critical
  }
};

const toApiHistory = (messages: ILocalGaiaMessage[]): IGaiaHistoryMessage[] =>
  messages
    .filter((m) => !m.error && (m.role === 'user' || m.role === 'assistant'))
    .map(({ role, text }) => ({ role: role as IGaiaHistoryMessage['role'], text }));

/**
 * Manages a GaIA conversation with local persistence scoped per userId,
 * error state per message, retry support, feedback and call-summary support.
 */
export const useGaiaConversation = (plan: TGaiaPlan = 'free', userId: string) => {
  const [messages, setMessages] = useState<ILocalGaiaMessage[]>(() => readStorage(userId));
  const [remaining, setRemaining] = useState<number | null>(null);
  const sendingIdRef = useRef<string | null>(null);

  const { loading, handleRequest } = useRequest(false);
  const SubmitFeedback = useSubmitGaiaFeedback();

  useEffect(() => {
    writeStorage(userId, messages);
  }, [userId, messages]);

  const updateMessage = useCallback((id: string, patch: Partial<ILocalGaiaMessage>) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    );
  }, []);

  const send = useCallback(
    async (text: string, existingId?: string) => {
      const id = existingId ?? generateId();
      sendingIdRef.current = id;

      const userMessage: ILocalGaiaMessage = { id, role: 'user', text, error: false };

      setMessages((prev) => {
        const withoutExisting = prev.filter((m) => m.id !== id);
        return [...withoutExisting, userMessage];
      });

      const contextLimit = GAIA_PLAN_LIMITS[plan].contextMessages;

      await handleRequest(
        async () => {
          const currentMessages = readStorage(userId);
          const cleanHistory = toApiHistory(currentMessages.filter((m) => m.id !== id));
          const trimmedHistory = cleanHistory.slice(-contextLimit);

          const { data } = await sendGaiaMessageRequest({ text, history: trimmedHistory });

          const assistantMessage: ILocalGaiaMessage = {
            id: generateId(),
            role: 'assistant',
            text: data?.reply.text ?? '',
            queryId: data?.queryId ?? null,
          };

          setMessages((prev) => [...prev, assistantMessage]);

          if (data?.usage != null) {
            setRemaining(data.usage.remaining);
          }

          return data;
        },
        (errMessage, err) => {
          updateMessage(id, { error: true });

          const status = isAxiosError(err) ? err.response?.status : null;

          if (status === 429) {
            toast.error(QUOTA_EXCEEDED_MESSAGE, { duration: 6000 });
            setRemaining(0);
            setMessages((prev) => [
              ...prev,
              {
                id: generateId(),
                role: 'assistant',
                text: QUOTA_EXCEEDED_MESSAGE,
              },
            ]);
          } else {
            toast.error(
              errMessage ?? 'GaIA no está disponible en este momento. Intenta de nuevo.',
              { duration: 5000 },
            );
          }
        },
      );
    },
    [plan, userId, handleRequest, updateMessage],
  );

  const retry = useCallback(
    (messageId: string) => {
      const message = messages.find((m) => m.id === messageId);
      if (!message || message.role !== 'user') return;
      send(message.text, messageId);
    },
    [messages, send],
  );

  const submitFeedback = useCallback(
    async (messageId: string, helpful: boolean) => {
      const message = messages.find((m) => m.id === messageId);
      if (!message?.queryId || message.feedback) return;
      const ok = await SubmitFeedback.handler(message.queryId, helpful);
      if (ok) {
        updateMessage(messageId, {
          feedback: helpful ? 'HELPFUL' : 'NOT_HELPFUL',
        });
      }
    },
    [messages, SubmitFeedback, updateMessage],
  );

  /** Agrega un mensaje especial de resumen de llamada al historial. */
  const appendCallSummary = useCallback(
    ({ transcript, durationSeconds }: { transcript: string; durationSeconds: number }) => {
      const summary: ILocalGaiaMessage = {
        id: generateId(),
        role: 'call-summary',
        text: transcript,
        callDuration: durationSeconds,
        callTranscript: transcript,
      };
      setMessages((prev) => [...prev, summary]);
    },
    [],
  );

  const clearChat = useCallback(() => {
    setMessages([]);
    setRemaining(null);
    localStorage.removeItem(buildStorageKey(userId));
  }, [userId]);

  return { messages, remaining, send, retry, submitFeedback, appendCallSummary, clearChat, loading };
};
