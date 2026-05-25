'use client';

import { AnimatePresence } from 'motion/react';
import { ClipboardList } from 'lucide-react';
import { ActivityCard } from '../ActivityCard';
import type { FieldTaskResponse } from '../../services/field-task.service';

interface ActivityListProps {
  activities: FieldTaskResponse[];
  loading: boolean;
  activeId?: string;
  onSelect: (activity: FieldTaskResponse) => void;
}

const SKELETON_COUNT = 6;

/**
 * Grid responsive de cards de actividades. Maneja estados de loading inicial,
 * vacío y normal. Las cards animan entrada/salida vía AnimatePresence (motion).
 */
export const ActivityList = ({
  activities,
  loading,
  activeId,
  onSelect,
}: ActivityListProps) => {
  console.log(activities);
  
  if (loading && activities?.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl border border-gray-100 bg-gray-50"
          />
        ))}
      </div>
    );
  }

  if (!loading && activities?.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-16 text-center">
        <ClipboardList className="mb-3 h-10 w-10 text-gray-300" strokeWidth={1.2} />
        <p className="text-sm font-medium text-gray-700">Aún no hay actividades</p>
        <p className="mt-1 text-xs text-gray-500">
          Usa el botón "Nueva actividad" para registrar la primera labor
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence initial={false}>
        {activities?.map((a) => (
          <ActivityCard
            key={a.id}
            activity={a}
            active={a.id === activeId}
            onClick={() => onSelect(a)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ActivityList;
