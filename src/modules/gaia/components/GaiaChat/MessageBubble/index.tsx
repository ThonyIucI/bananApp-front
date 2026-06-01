'use client';

import { ThumbsUp, ThumbsDown, Volume2, VolumeX, RotateCcw, AlertCircle, Phone, Clock } from 'lucide-react';
import { MarkdownText } from '@/@common/components/MarkdownText';
import { splitIntoSegments } from '@/@common/tts/segments';
import type { ILocalGaiaMessage } from '../../../hooks/useGaiaConversation';
import type { ITtsControl } from '@/@common/hooks/useTextToSpeech';

interface MessageBubbleProps {
  message: ILocalGaiaMessage;
  onRetry?: (id: string) => void;
  onFeedback?: (messageId: string, helpful: boolean) => void;
  tts?: ITtsControl;
}

/** Formatea duración en segundos como "X min Y seg" o "Y seg". */
const formatDuration = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m} min ${s} seg` : `${s} seg`;
};

/** Renders a single chat bubble. User messages align right, GaIA messages align left. */
export const MessageBubble = ({ message, onRetry, onFeedback, tts }: MessageBubbleProps) => {
  const isUser = message.role === 'user';
  const isCallSummary = message.role === 'call-summary';

  if (isCallSummary) {
    return (
      <div className="flex justify-center">
        <div className="w-full max-w-sm rounded-2xl bg-indigo-50 px-4 py-3 ring-1 ring-indigo-100">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100">
              <Phone className="h-3 w-3 text-indigo-500" />
            </div>
            <span className="text-xs font-semibold text-indigo-700">Llamada con GaIA</span>
            {message.callDuration !== undefined && (
              <span className="ml-auto flex items-center gap-1 text-xs text-indigo-400">
                <Clock className="h-3 w-3" />
                {formatDuration(message.callDuration)}
              </span>
            )}
          </div>
          {message.callTranscript && (
            <p className="text-xs leading-relaxed text-indigo-600 opacity-80">{message.callTranscript}</p>
          )}
        </div>
      </div>
    );
  }
  const hasError = !!message.error;
  const isAssistant = message.role === 'assistant';
  const reading = tts?.isReadingId(message.id) ?? false;

  const showFeedback = isAssistant && !hasError && !!message.queryId && !!onFeedback;
  const hasFeedback = !!message.feedback;

  // Memoize segments so the same split is shared by both MarkdownText and TTS calls
  const segments = isAssistant ? splitIntoSegments(message.text) : [];

  const activeSegmentIndex = reading ? (tts?.activeSegmentIndex ?? null) : null;

  const handlePlaySegment = (index: number) => {
    tts?.readFromSegment(message.text, message.id, index);
  };

  return (
    <div className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3BB25E] text-xs font-bold text-white shadow-sm">
          G
        </div>
      )}

      <div className={`flex max-w-[75%] flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={[
            'group relative rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm',
            'animate-message-in',
            isUser && !hasError
              ? 'rounded-br-sm bg-[#3BB25E] text-white'
              : isUser && hasError
                ? 'rounded-br-sm bg-red-50 text-red-800 ring-1 ring-red-200'
                : 'rounded-bl-sm bg-white text-gray-800 ring-1 ring-gray-100',
          ].join(' ')}
        >
          {isAssistant && !hasError ? (
            <MarkdownText
              text={message.text}
              activeSegmentIndex={activeSegmentIndex}
              onPlaySegment={segments.length > 1 ? handlePlaySegment : undefined}
            />
          ) : (
            <p className="whitespace-pre-wrap wrap-break-word">{message.text}</p>
          )}

          {/* Global audio button — reads the whole message from the start */}
          {isAssistant && !hasError && tts && (
            <button
              type="button"
              onClick={() => tts.read(message.text, message.id)}
              aria-label={reading ? 'Detener lectura' : 'Escuchar mensaje'}
              title={reading ? 'Detener lectura' : 'Escuchar mensaje'}
              className={[
                'absolute -bottom-2 -right-7',
                'flex h-11 w-11 items-center justify-center rounded-full shadow-sm',
                'bg-white ring-1 transition-all duration-150',
                'opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
                reading
                  ? 'scale-110 animate-pulse ring-[#3BB25E] text-[#3BB25E]'
                  : 'ring-gray-200 text-gray-400 hover:text-[#3BB25E] hover:ring-[#3BB25E] active:scale-95',
              ].join(' ')}
            >
              {reading ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* 👍/👎 feedback buttons — only for assistant messages with a queryId */}
        {showFeedback && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={hasFeedback}
              onClick={() => onFeedback(message.id, true)}
              aria-label="Respuesta útil"
              title="Útil"
              className={[
                'flex h-6 w-6 items-center justify-center rounded-full transition-all duration-150',
                'ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3BB25E]',
                message.feedback === 'HELPFUL'
                  ? 'bg-[#3BB25E] text-white ring-[#3BB25E]'
                  : hasFeedback
                    ? 'cursor-default bg-gray-50 text-gray-300 ring-gray-100'
                    : 'bg-white text-gray-400 ring-gray-200 hover:text-[#3BB25E] hover:ring-[#3BB25E] active:scale-95',
              ].join(' ')}
            >
              <ThumbsUp className="h-3 w-3" />
            </button>

            <button
              type="button"
              disabled={hasFeedback}
              onClick={() => onFeedback(message.id, false)}
              aria-label="Respuesta no útil"
              title="No útil"
              className={[
                'flex h-6 w-6 items-center justify-center rounded-full transition-all duration-150',
                'ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400',
                message.feedback === 'NOT_HELPFUL'
                  ? 'bg-red-500 text-white ring-red-500'
                  : hasFeedback
                    ? 'cursor-default bg-gray-50 text-gray-300 ring-gray-100'
                    : 'bg-white text-gray-400 ring-gray-200 hover:text-red-400 hover:ring-red-400 active:scale-95',
              ].join(' ')}
            >
              <ThumbsDown className="h-3 w-3" />
            </button>
          </div>
        )}

        {hasError && (
          <div className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-red-400" />
            <span className="text-xs text-red-500">Error al enviar</span>
            {onRetry && (
              <button
                type="button"
                onClick={() => onRetry(message.id)}
                className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-[#3BB25E] transition-colors hover:bg-[#3BB25E]/10 active:scale-[0.97]"
              >
                <RotateCcw className="h-3 w-3" />
                Reintentar
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
