'use client';

import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

type KpiTone = 'primary' | 'sky' | 'amber' | 'violet';

const TONE_CLASS: Record<KpiTone, string> = {
  primary: 'bg-[#27ae60]/10 text-[#27ae60]',
  sky: 'bg-sky-100 text-sky-700',
  amber: 'bg-amber-100 text-amber-700',
  violet: 'bg-violet-100 text-violet-700',
};

interface KpiCardProps {
  label: string;
  value: string | number;
  /** Sufijo discreto al lado del número (ej. "ha", "users"). */
  unit?: string;
  /** Texto secundario debajo del valor para contexto adicional. */
  hint?: string;
  icon?: LucideIcon;
  tone?: KpiTone;
  loading?: boolean;
}

/**
 * Tarjeta de KPI para dashboards. Estilo organic-biophilic + alto contraste:
 * número grande en `text-gray-900` con `tabular-nums`, label uppercase pequeño,
 * ícono con badge tonal a la izquierda. Animación de entrada con motion/react.
 */
export const KpiCard = ({
  label,
  value,
  unit,
  hint,
  icon: Icon,
  tone = 'primary',
  loading,
}: KpiCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
    className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
  >
    {Icon && (
      <span
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
          TONE_CLASS[tone],
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
      </span>
    )}
    <div className="min-w-0 flex-1">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
        {label}
      </p>
      {loading ? (
        <Skeleton className="mt-1 h-7 w-24" />
      ) : (
        <p className="mt-0.5 text-2xl font-bold tabular-nums leading-tight text-gray-900">
          {value}
          {unit && (
            <span className="ml-1 text-sm font-medium text-gray-600">{unit}</span>
          )}
        </p>
      )}
      {hint && !loading && (
        <p className="mt-1 truncate text-xs text-gray-500">{hint}</p>
      )}
    </div>
  </motion.div>
);

export default KpiCard;
