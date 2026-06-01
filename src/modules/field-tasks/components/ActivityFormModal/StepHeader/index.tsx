'use client';

import { cn } from '@/lib/utils';

interface StepHeaderProps {
  total: number;
  current: number;
}

/** Indicador minimalista de pasos del wizard — pills horizontales que se expanden en el step activo. */
export const StepHeader = ({ total, current }: StepHeaderProps) => (
  <div className="flex items-center justify-center gap-1.5 pb-1 pt-1">
    {Array.from({ length: total }).map((_, i) => (
      <span
        key={i}
        aria-hidden
        className={cn(
          'h-1.5 rounded-full transition-all duration-300 ease-out',
          i === current ? 'w-8 bg-[#27ae60]' : 'w-4 bg-gray-200',
        )}
      />
    ))}
  </div>
);

export default StepHeader;
