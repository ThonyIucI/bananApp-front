'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PhoneOff, Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CallScreenProps {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  quotaRemaining: number | null;
  quotaLimit: number | null;
  onHangUp: () => void;
  onMute: () => void;
  isMuted: boolean;
}

/** Formatea segundos como M:SS */
const formatTimer = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

/** Full-screen call overlay with slide-up animation. */
export const CallScreen = ({
  isListening,
  isSpeaking,
  transcript,
  quotaRemaining,
  quotaLimit,
  onHangUp,
  onMute,
  isMuted,
}: CallScreenProps) => {
  const prefersReducedMotion = useReducedMotion();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const statusLabel = isSpeaking ? 'GaIA está respondiendo…' : isListening ? 'Escuchando…' : 'Conectando…';

  const quotaColor =
    quotaRemaining === null || quotaLimit === null
      ? 'bg-gray-700 text-gray-300'
      : quotaRemaining <= 0
        ? 'bg-red-900/60 text-red-300 ring-1 ring-red-700'
        : quotaRemaining / quotaLimit <= 0.2
          ? 'bg-amber-900/60 text-amber-300 ring-1 ring-amber-700'
          : 'bg-emerald-900/50 text-emerald-300 ring-1 ring-emerald-700';

  const panelAnimation = prefersReducedMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { y: '100%' },
        animate: { y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
        exit: { y: '100%', transition: { duration: 0.25, ease: 'easeIn' as const } },
      };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#0a0f1e] px-6 pb-12 pt-16"
      {...panelAnimation}
    >
      {/* Quota badge — top right */}
      {quotaRemaining !== null && quotaLimit !== null && (
        <div className={`absolute right-5 top-5 rounded-full px-3 py-1 text-xs font-medium ${quotaColor}`}>
          {quotaRemaining} / {quotaLimit}
        </div>
      )}

      {/* Center — avatar + status */}
      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        {/* Concentric wave rings */}
        <div className="relative flex items-center justify-center">
          {!prefersReducedMotion && (isSpeaking || isListening) && (
            <>
              <motion.div
                className="absolute rounded-full border border-emerald-500/30"
                animate={{ width: ['90px', '130px'], height: ['90px', '130px'], opacity: [0.6, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
              />
              <motion.div
                className="absolute rounded-full border border-emerald-500/20"
                animate={{ width: ['90px', '170px'], height: ['90px', '170px'], opacity: [0.4, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut', delay: 0.4 }}
              />
            </>
          )}

          {/* Avatar */}
          <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-900/50">
            <span className="text-3xl font-bold text-white">G</span>
          </div>
        </div>

        {/* Name + status */}
        <div className="flex flex-col items-center gap-1">
          <p className="text-xl font-semibold text-white">GaIA</p>
          <motion.p
            key={statusLabel}
            className="text-sm text-emerald-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {statusLabel}
          </motion.p>
          <p className="mt-1 text-xs text-gray-500">En llamada · {formatTimer(elapsedSeconds)}</p>
        </div>

        {/* Transcript streaming */}
        {transcript && (
          <motion.p
            className="max-w-xs text-center text-sm leading-relaxed text-gray-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
          >
            {transcript}
          </motion.p>
        )}
      </div>

      {/* Bottom controls */}
      <div className="flex items-center gap-8">
        <Button
          type="button"
          onClick={onMute}
          aria-label={isMuted ? 'Activar micrófono' : 'Silenciar micrófono'}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-700 text-white hover:bg-gray-600"
        >
          {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </Button>

        <Button
          type="button"
          onClick={onHangUp}
          aria-label="Colgar llamada"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-900/50 hover:bg-red-700 active:scale-95"
        >
          <PhoneOff className="h-6 w-6" />
        </Button>
      </div>
    </motion.div>
  );
};
