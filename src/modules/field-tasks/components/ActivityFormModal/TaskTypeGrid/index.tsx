'use client';

import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import {
  TaskTypeIcon,
  taskTypeBadgeClass,
} from '../../TaskTypeIcon';
import type { TaskTypeResponse } from '../../../services/task-type.service';

interface TaskTypeGridProps {
  taskTypes: TaskTypeResponse[];
  selectedKey: string;
  onSelect: (taskType: TaskTypeResponse) => void;
  loading?: boolean;
}

const SKELETON_COUNT = 6;

/**
 * Grid responsive de tipos de actividad. Cada item es un botón grande con ícono
 * + label centrado. Selección visible con borde y anillo del color primario.
 */
export const TaskTypeGrid = ({
  taskTypes,
  selectedKey,
  onSelect,
  loading,
}: TaskTypeGridProps) => {
  if (loading && taskTypes.length === 0) {
    return (
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl border border-gray-100 bg-gray-50"
          />
        ))}
      </div>
    );
  }

  if (taskTypes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-10 text-center">
        <p className="text-sm font-medium text-gray-700">
          No hay tipos de actividad disponibles
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Verifica que tu parcela tenga un cultivo asignado
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {taskTypes.map((tt) => {
        const isSelected = selectedKey === tt.key;
        return (
          <motion.button
            key={tt.id}
            type="button"
            onClick={() => onSelect(tt)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            whileTap={{ scale: 0.97 }}
            className={cn(
              'group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 p-4 text-center transition-colors',
              isSelected
                ? 'border-[#27ae60] bg-[#27ae60]/5 shadow-sm'
                : 'border-gray-200 bg-white hover:border-[#27ae60]/40',
            )}
          >
            <span
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-xl',
                taskTypeBadgeClass(tt.key),
              )}
            >
              <TaskTypeIcon taskKey={tt.key} className="h-5 w-5" />
            </span>
            <span className="text-xs font-semibold leading-tight text-gray-900 sm:text-sm">
              {tt.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default TaskTypeGrid;
