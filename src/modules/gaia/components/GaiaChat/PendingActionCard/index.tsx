'use client';

import { motion } from 'motion/react';
import { CheckCircle, XCircle, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateFieldTask } from '@/modules/field-tasks/hooks/useCreateFieldTask';
import type { IPendingAction } from '../../../types/gaia-live.types';
import type { CreateFieldTaskPayload } from '@/modules/field-tasks/services/field-task.service';

interface PendingActionCardProps {
  action: IPendingAction;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Card que muestra la acción pendiente detectada por GaIA y solicita confirmación
 * antes de persistirla. Se renderiza inline en el flujo del chat (no sobre overlay).
 */
export const PendingActionCard = ({ action, onConfirm, onCancel }: PendingActionCardProps) => {
  const CreateFieldTask = useCreateFieldTask();

  const handleConfirm = async () => {
    const { plotId, ...rest } = action.payload as unknown as { plotId: string } & CreateFieldTaskPayload;
    const result = await CreateFieldTask.handler(plotId, rest);
    if (result) onConfirm();
  };

  return (
    <motion.div
      className="rounded-2xl bg-emerald-50 p-4 shadow-sm ring-1 ring-emerald-200"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.98 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {/* Icon + summary */}
      <div className="mb-4 flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 ring-1 ring-emerald-200">
          <Leaf className="h-5 w-5 text-emerald-700" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Registrar actividad</p>
          <p className="mt-0.5 text-sm font-medium text-gray-800">{action.humanSummary}</p>
        </div>
      </div>

      {/* Buttons 50/50 */}
      <div className="flex gap-3">
        <Button
          type="button"
          onClick={onCancel}
          disabled={CreateFieldTask.loading}
          className="h-11 flex-1 rounded-xl bg-white text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50 disabled:opacity-50"
        >
          <XCircle className="mr-1.5 h-5 w-5" />
          Cancelar
        </Button>
        <Button
          type="button"
          onClick={handleConfirm}
          disabled={CreateFieldTask.loading}
          className="h-11 flex-1 rounded-xl bg-[#3BB25E] text-white hover:bg-[#2d9a4e] disabled:opacity-50"
        >
          <CheckCircle className="mr-1.5 h-5 w-5" />
          {CreateFieldTask.loading ? 'Guardando…' : 'Confirmar'}
        </Button>
      </div>
    </motion.div>
  );
};
