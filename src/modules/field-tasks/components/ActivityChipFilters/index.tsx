'use client';

import { LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  TaskTypeIcon,
  taskTypeBadgeClass,
} from '../TaskTypeIcon';
import type { TaskTypeResponse } from '../../services/task-type.service';

interface ActivityChipFiltersProps {
  taskTypes: TaskTypeResponse[];
  activeKey: string | null;
  onChange: (taskKey: string | null) => void;
}

export const ALL_FILTER_KEY = null;

/**
 * Chips horizontales de filtro por task_type. "Todas" siempre primero;
 * el resto se ordena por `label` (alfabéticamente) — para mover a "orden por uso"
 * cuando exista métrica, basta cambiar la función de sort.
 */
export const ActivityChipFilters = ({
  taskTypes,
  activeKey,
  onChange,
}: ActivityChipFiltersProps) => {
  const sorted = [...taskTypes].sort((a, b) => a.label.localeCompare(b.label));

  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      <FilterChip
        active={activeKey === ALL_FILTER_KEY}
        onClick={() => onChange(ALL_FILTER_KEY)}
        label="Todas"
        icon={<LayoutGrid className="h-3.5 w-3.5" strokeWidth={2} />}
      />
      {sorted.map((tt) => (
        <FilterChip
          key={tt.id}
          active={activeKey === tt.key}
          onClick={() => onChange(tt.key)}
          label={tt.label}
          icon={<TaskTypeIcon taskKey={tt.key} className="h-3.5 w-3.5" />}
          mutedBadge={taskTypeBadgeClass(tt.key)}
        />
      ))}
    </div>
  );
};

interface FilterChipProps {
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
  mutedBadge?: string;
}

const FilterChip = ({ active, onClick, label, icon, mutedBadge }: FilterChipProps) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      'flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150',
      active
        ? 'bg-[#27ae60] text-white shadow-sm'
        : 'border border-gray-200 bg-white text-gray-700 hover:border-[#27ae60]/40 hover:text-[#27ae60]',
    )}
  >
    {icon && (
      <span
        className={cn(
          'flex h-4 w-4 items-center justify-center rounded-full',
          active ? 'bg-white/15 text-white' : mutedBadge ?? 'text-gray-500',
        )}
      >
        {icon}
      </span>
    )}
    {label}
  </button>
);

export default ActivityChipFilters;
