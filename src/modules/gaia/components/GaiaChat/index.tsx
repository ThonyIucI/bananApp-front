'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, Phone, PhoneOff, Mic, MicOff, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuthContext } from '@/modules/auth/context/auth.context';
import { useGaiaConversation } from '../../hooks/useGaiaConversation';
import { useGaiaLive } from '../../hooks/useGaiaLive';
import { useTextToSpeech } from '@/@common/hooks/useTextToSpeech';
import { useTtsSettings } from '@/@common/hooks/useTtsSettings';
import { useBoolean } from '@/@common/hooks/useBoolean';
import { TtsSetupSheet } from '@/@common/components/TtsSetupSheet';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { QuotaBadge } from './QuotaBadge';
import { PendingActionCard } from './PendingActionCard';
import { GAIA_PLAN_LIMITS } from '../../constants';
import type { TGaiaPlan } from '../../constants';

interface GaiaChatProps {
  plan?: TGaiaPlan;
  onBack?: () => void;
}

/** Formatea segundos como M:SS para el timer de la llamada. */
const formatTimer = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

/**
 * Vista independiente del chat de GaIA (estilo red social, a pantalla completa).
 * El modo live no abre otra pantalla: tiñe el header de verde "nebulosa", muestra
 * el botón de cortar arriba y la transcripción se integra en el propio chat.
 */
export const GaiaChat = ({ plan = 'free', onBack }: GaiaChatProps) => {
  const { user, accessToken } = useAuthContext();
  const userId = user?.id ?? '';

  const Conversation = useGaiaConversation(plan, userId);
  const GaiaLive = useGaiaLive(accessToken);
  const Tts = useTextToSpeech();
  const TtsSettings = useTtsSettings();
  const showCall = useBoolean();
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevMsgCountRef = useRef(0);
  const callStartTimeRef = useRef<number | null>(null);
  const [callElapsed, setCallElapsed] = useState(0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [Conversation.messages, GaiaLive.transcript]);

  useEffect(() => {
    const msgs = Conversation.messages;
    if (TtsSettings.autoRead && msgs.length > prevMsgCountRef.current) {
      const last = msgs[msgs.length - 1];
      if (last?.role === 'assistant' && !last.error) {
        Tts.read(last.text, last.id);
      }
    }
    prevMsgCountRef.current = msgs.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Conversation.messages]);

  useEffect(() => {
    return () => {
      Tts.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timer de la llamada: corre mientras la sesión live está abierta.
  useEffect(() => {
    if (!showCall.active) {
      setCallElapsed(0);
      return;
    }
    const id = setInterval(() => setCallElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [showCall.active]);

  const handleStartCall = () => {
    callStartTimeRef.current = Date.now();
    showCall.on();
    GaiaLive.start();
  };

  const handleHangUp = () => {
    GaiaLive.stop();
    const durationSeconds = callStartTimeRef.current
      ? Math.round((Date.now() - callStartTimeRef.current) / 1000)
      : 0;
    callStartTimeRef.current = null;
    if (GaiaLive.transcript) {
      Conversation.appendCallSummary({
        transcript: GaiaLive.transcript,
        durationSeconds,
      });
    }
    showCall.off();
  };

  const planLimit = GAIA_PLAN_LIMITS[plan].dailyInteractions;
  const isLive = showCall.active;
  const callStatus = !GaiaLive.isConnected
    ? 'Conectando…'
    : GaiaLive.isSpeaking
      ? 'GaIA está respondiendo…'
      : GaiaLive.isListening
        ? 'Escuchando…'
        : 'En llamada';

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white">
      {/* Header — se torna nebulosa verde durante la llamada */}
      <header
        className={cn(
          'flex items-center justify-between gap-3 px-4 py-3 transition-colors',
          isLive ? 'gaia-nebula text-white' : 'border-b border-gray-200 bg-white',
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {onBack && !isLive && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onBack}
              aria-label="Volver"
              className="size-11 shrink-0 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="size-6" />
            </Button>
          )}
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm',
              isLive ? 'bg-white/20 ring-1 ring-white/40' : 'bg-[#3BB25E]',
            )}
          >
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className={cn('truncate text-base font-semibold', isLive ? 'text-white' : 'text-gray-900')}>
              GaIA
            </p>
            <p className={cn('truncate text-xs font-medium', isLive ? 'text-emerald-50/90' : 'text-gray-500')}>
              {isLive ? `${callStatus} · ${formatTimer(callElapsed)}` : 'Asistente agrícola'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isLive ? (
            <>
              {/* Mute */}
              <Button
                type="button"
                onClick={GaiaLive.isMuted ? GaiaLive.unmute : GaiaLive.mute}
                aria-label={GaiaLive.isMuted ? 'Activar micrófono' : 'Silenciar micrófono'}
                className="size-11 rounded-full bg-white/20 text-white ring-1 ring-white/40 hover:bg-white/30"
              >
                {GaiaLive.isMuted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
              </Button>
              {/* Hang up — arriba, para recibir el texto y mostrarlo en el chat */}
              <div className="relative">
                <span className="absolute inset-0 animate-ping rounded-full bg-red-500/40" />
                <Button
                  type="button"
                  onClick={handleHangUp}
                  aria-label="Colgar llamada"
                  className="relative size-11 rounded-full bg-red-600 text-white shadow-sm hover:bg-red-700"
                >
                  <PhoneOff className="size-5" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <QuotaBadge remaining={Conversation.remaining} limit={planLimit} />

              {/* Call button — verde sólido, alto contraste */}
              <Button
                type="button"
                onClick={handleStartCall}
                aria-label="Llamar a GaIA"
                className="size-11 shrink-0 rounded-full bg-[#3BB25E] text-white shadow-sm hover:bg-[#2d9a4e]"
              >
                <Phone className="size-5" />
              </Button>

              {Conversation.messages.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={Conversation.clearChat}
                  aria-label="Limpiar chat"
                  className="size-11 shrink-0 text-gray-500 hover:text-gray-700"
                >
                  <Trash2 className="size-5" />
                </Button>
              )}
            </>
          )}
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 px-4 py-4">
        {Conversation.messages.length === 0 && !isLive && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#3BB25E]/10">
              <Bot className="h-7 w-7 text-[#3BB25E]" />
            </div>
            <p className="text-base font-semibold text-gray-800">¡Hola! Soy GaIA</p>
            <p className="max-w-xs text-sm text-gray-500">
              Tu asistente agrícola. Pregúntame sobre tus cultivos, parcelas o actividades del campo.
            </p>
          </div>
        )}

        {Conversation.messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            onRetry={Conversation.retry}
            onFeedback={Conversation.submitFeedback}
            tts={Tts}
          />
        ))}

        {/* Transcripción en vivo durante la llamada — integrada en el chat */}
        {isLive && GaiaLive.transcript && (
          <div className="flex items-end gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3BB25E] text-xs font-bold text-white shadow-sm">
              G
            </div>
            <motion.div
              className="max-w-[75%] rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-sm leading-relaxed text-gray-800 shadow-sm ring-1 ring-emerald-100"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {GaiaLive.transcript}
            </motion.div>
          </div>
        )}

        {Conversation.loading && (
          <div className="flex items-end gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3BB25E] text-xs font-bold text-white shadow-sm">
              G
            </div>
            <div className="rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm ring-1 ring-gray-100">
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Acción pendiente (confirmar registro) — inline sobre el input */}
      <AnimatePresence>
        {GaiaLive.pendingAction && (
          <div className="border-t border-gray-200 bg-white px-4 pt-3">
            <PendingActionCard
              action={GaiaLive.pendingAction}
              onConfirm={GaiaLive.confirmAction}
              onCancel={GaiaLive.cancelAction}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Input — oculto durante la llamada (la voz es el canal) */}
      {!isLive && <ChatInput onSubmit={Conversation.send} disabled={Conversation.loading} />}

      {Tts.showSetup && (
        <TtsSetupSheet
          piperStatus={Tts.piperStatus}
          piperProgress={Tts.piperProgress}
          onDownload={Tts.triggerPiperDownload}
          onDismiss={Tts.dismissSetup}
        />
      )}
    </div>
  );
};
