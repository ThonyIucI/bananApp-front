'use client';

import { motion } from 'motion/react';
import { MapPin, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate } from '@/@common/utils/date';
import {
  TaskTypeIcon,
  taskTypeBadgeClass,
} from '../TaskTypeIcon';
import type { FieldTaskResponse } from '../../services/field-task.service';

interface ActivityCardProps {
  activity: FieldTaskResponse;
  onClick: () => void;
  active?: boolean;
}

/** Tarjeta visual de una actividad en el grid de /actividades. */
export const ActivityCard = ({ activity, onClick, active }: ActivityCardProps) => (
  <motion.button
    type="button"
    onClick={onClick}
    layout
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
    whileTap={{ scale: 0.98 }}
    className={cn(
      'group flex w-full cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 text-left shadow-sm transition-colors',
      active
        ? 'border-[#27ae60] ring-2 ring-[#27ae60]/15'
        : 'border-gray-200 hover:border-[#27ae60]/40 hover:shadow-md',
    )}
  >
    <span
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
        taskTypeBadgeClass(activity.taskType.key),
      )}
    >
      <TaskTypeIcon taskKey={activity.taskType.key} className="h-5 w-5" />
    </span>
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-semibold text-gray-900">
        {activity.taskType.label}
      </p>
      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-gray-600">
        <MapPin className="h-3 w-3 shrink-0" strokeWidth={2} />
        <span className="truncate">{activity.plot.name}</span>
        {activity.subPlot && (
          <span className="truncate text-gray-400">· {activity.subPlot.name}</span>
        )}
      </p>
      <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
        <Calendar className="h-3 w-3 shrink-0" strokeWidth={2} />
        {formatDate(activity.performedAt)}
      </p>
    </div>
  </motion.button>
);

export default ActivityCard;
