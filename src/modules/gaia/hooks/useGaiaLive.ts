'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { createGaiaLiveSocket, EGaiaLiveEvent } from '../services/gaia-live.service';
import type { IPendingAction, ILiveQuota } from '../types/gaia-live.types';

const PCM16_SAMPLE_RATE = 16000;
const PLAYBACK_SAMPLE_RATE = 24000;
const SCRIPT_PROCESSOR_BUFFER = 4096;

/** Convierte un Float32Array de samples a PCM16 base64. */
const float32ToPcm16Base64 = (floats: Float32Array): string => {
  const buf = new ArrayBuffer(floats.length * 2);
  const view = new DataView(buf);
  for (let i = 0; i < floats.length; i++) {
    const s = Math.max(-1, Math.min(1, floats[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
};

/** Decodifica base64 a Float32Array normalizado para AudioBuffer. */
const base64ToFloat32 = (b64: string): Float32Array => {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;
  return float32;
};

export interface IGaiaLiveState {
  isConnected: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  isMuted: boolean;
  transcript: string;
  pendingAction: IPendingAction | null;
  quotaRemaining: number | null;
  quotaLimit: number | null;
}

export interface IGaiaLiveMethods {
  start: () => void;
  stop: () => void;
  sendText: (text: string) => void;
  confirmAction: () => void;
  cancelAction: () => void;
  mute: () => void;
  unmute: () => void;
}

/**
 * Hook que gestiona la sesión de voz en tiempo real con GaIA Live.
 * Maneja captura de audio (mic → PCM16 → WS) y reproducción (WS → PCM24 → speaker).
 */
export const useGaiaLive = (token: string | null): IGaiaLiveState & IGaiaLiveMethods => {
  const [isConnected, setIsConnected] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [pendingAction, setPendingAction] = useState<IPendingAction | null>(null);
  const [quotaRemaining, setQuotaRemaining] = useState<number | null>(null);
  const [quotaLimit, setQuotaLimit] = useState<number | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const captureCtxRef = useRef<AudioContext | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const playbackQueueRef = useRef<AudioBuffer[]>([]);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);

  const stopCapture = useCallback(() => {
    processorRef.current?.disconnect();
    processorRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    captureCtxRef.current?.close();
    captureCtxRef.current = null;
    setIsListening(false);
  }, []);

  const playNextInQueue = useCallback(() => {
    const ctx = playbackCtxRef.current;
    if (!ctx || playbackQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      setIsSpeaking(false);
      return;
    }
    const buffer = playbackQueueRef.current.shift()!;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.onended = playNextInQueue;
    source.start();
    isPlayingRef.current = true;
    setIsSpeaking(true);
  }, []);

  const enqueueAudio = useCallback(
    (base64: string) => {
      const ctx = playbackCtxRef.current;
      if (!ctx) return;
      const float32 = base64ToFloat32(base64);
      const buffer = ctx.createBuffer(1, float32.length, PLAYBACK_SAMPLE_RATE);
      buffer.copyToChannel(float32, 0);
      playbackQueueRef.current.push(buffer);
      if (!isPlayingRef.current) playNextInQueue();
    },
    [playNextInQueue],
  );

  const startCapture = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    const ctx = new AudioContext({ sampleRate: PCM16_SAMPLE_RATE });
    captureCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const processor = ctx.createScriptProcessor(SCRIPT_PROCESSOR_BUFFER, 1, 1);
    processor.onaudioprocess = (e) => {
      if (isMutedRef.current) return;
      const pcm = float32ToPcm16Base64(e.inputBuffer.getChannelData(0));
      socketRef.current?.emit(EGaiaLiveEvent.AUDIO, { audio: pcm });
    };
    source.connect(processor);
    processor.connect(ctx.destination);
    processorRef.current = processor;
    setIsListening(true);
  }, []);

  const stop = useCallback(() => {
    stopCapture();
    socketRef.current?.emit(EGaiaLiveEvent.END);
    socketRef.current?.disconnect();
    socketRef.current = null;
    playbackCtxRef.current?.close();
    playbackCtxRef.current = null;
    playbackQueueRef.current = [];
    isPlayingRef.current = false;
    setIsConnected(false);
    setIsSpeaking(false);
    setTranscript('');
  }, [stopCapture]);

  const start = useCallback(async () => {
    if (!token || socketRef.current) return;

    playbackCtxRef.current = new AudioContext({ sampleRate: PLAYBACK_SAMPLE_RATE });

    const socket = createGaiaLiveSocket(token);
    socketRef.current = socket;

    socket.on('connect', async () => {
      setIsConnected(true);
      socket.emit(EGaiaLiveEvent.START);
      await startCapture();
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      setIsListening(false);
      setIsSpeaking(false);
    });

    socket.on(EGaiaLiveEvent.AUDIO_RESPONSE, ({ audio }: { audio: string }) => {
      enqueueAudio(audio);
    });

    socket.on(EGaiaLiveEvent.TEXT_RESPONSE, ({ text }: { text: string; isFinal: boolean }) => {
      setTranscript((prev) => prev + text);
    });

    socket.on(EGaiaLiveEvent.TURN_COMPLETE, () => {
      setTranscript('');
    });

    socket.on(EGaiaLiveEvent.PENDING_ACTION, (action: IPendingAction) => {
      setPendingAction(action);
    });

    socket.on(EGaiaLiveEvent.QUOTA_UPDATE, ({ remaining, limit }: ILiveQuota) => {
      setQuotaRemaining(remaining);
      setQuotaLimit(limit);
    });

    socket.on(EGaiaLiveEvent.QUOTA_EXCEEDED, () => {
      stop();
    });

    socket.on(EGaiaLiveEvent.ERROR, ({ message }: { message: string }) => {
      console.error('[GaIA Live]', message);
    });
  }, [token, startCapture, enqueueAudio, stop]);

  const sendText = useCallback((text: string) => {
    socketRef.current?.emit(EGaiaLiveEvent.TEXT, { text });
  }, []);

  const confirmAction = useCallback(() => {
    setPendingAction(null);
  }, []);

  const cancelAction = useCallback(() => {
    setPendingAction(null);
    sendText('Cancelado');
  }, [sendText]);

  const mute = useCallback(() => {
    isMutedRef.current = true;
    setIsMuted(true);
  }, []);

  const unmute = useCallback(() => {
    isMutedRef.current = false;
    setIsMuted(false);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isConnected,
    isListening,
    isSpeaking,
    isMuted,
    transcript,
    pendingAction,
    quotaRemaining,
    quotaLimit,
    start,
    stop,
    sendText,
    confirmAction,
    cancelAction,
    mute,
    unmute,
  };
};
