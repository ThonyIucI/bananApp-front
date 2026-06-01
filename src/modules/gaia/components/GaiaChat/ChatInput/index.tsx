'use client';

import { useState } from 'react';
import { Send, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSubmit: (text: string) => void;
  disabled: boolean;
}

/** Text input with a dynamic right button: Send when text exists, Mic (disabled) when empty. */
export const ChatInput = ({ onSubmit, disabled }: ChatInputProps) => {
  const [text, setText] = useState('');

  const hasText = text.trim().length > 0;

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-gray-100 bg-white p-3 sm:p-4">
      <div className="flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Escribe un mensaje..."
          rows={1}
          className={cn(
            'flex-1 resize-none rounded-2xl border bg-gray-50 px-4 py-3 text-base',
            'placeholder:text-gray-500 outline-none transition-colors',
            'max-h-32 min-h-12 overflow-y-auto',
            disabled
              ? 'cursor-not-allowed opacity-50'
              : 'border-gray-300 focus:border-[#3BB25E] focus:bg-white focus:ring-2 focus:ring-[#3BB25E]/30',
          )}
          style={{ fieldSizing: 'content' } as React.CSSProperties}
        />

        {hasText ? (
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={disabled}
            aria-label="Enviar mensaje"
            className="size-12 shrink-0 rounded-full bg-[#3BB25E] text-white shadow-md hover:bg-[#2d9a4e]"
          >
            <Send className="size-6" />
          </Button>
        ) : (
          <Button
            type="button"
            disabled
            aria-label="Entrada de voz (disponible pronto)"
            title="Próximamente"
            className="size-12 shrink-0 rounded-full bg-gray-200 text-gray-500"
          >
            <Mic className="size-6" />
          </Button>
        )}
      </div>
    </div>
  );
};
