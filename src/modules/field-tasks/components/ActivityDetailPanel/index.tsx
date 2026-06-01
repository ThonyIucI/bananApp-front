'use client';

import { Pencil, Trash2, CheckCircle2, XCircle, Hash, Calendar, Type, List } from 'lucide-react';
import { DetailPanel } from '@/@common/components/DetailPanel';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/@common/utils/date';
import { cn } from '@/lib/utils';
import { EDetailValueType } from '@/@common/constants/task-types';
import { TaskTypeIcon, taskTypeBadgeClass } from '../TaskTypeIcon';
import type { FieldTaskResponse, FieldTaskDetailResponse } from '../../services/field-task.service';

interface ActivityDetailPanelProps {
  activity: FieldTaskResponse | null;
  loading?: boolean;
  onClose: () => void;
  onEdit: (activity: FieldTaskResponse) => void;
  onDelete: (activity: FieldTaskResponse) => void;
}

/**
 * Formatea el valor de un FieldTaskDetail usando `valueType` como fuente de verdad.
 * Devuelve `null` para valores ausentes (el caller decide el fallback visual).
 */
const formatDetailValue = (detail: FieldTaskDetailResponse): string | null => {
  if (detail.value === null || detail.value === undefined) return null;
  if (detail.optionLabel) return detail.optionLabel;

  switch (detail.valueType) {
    case EDetailValueType.DATE:
      return typeof detail.value === 'string' ? formatDate(detail.value) : null;
    case EDetailValueType.NUMERIC:
      return typeof detail.value === 'number'
        ? detail.value.toLocaleString('es', { maximumFractionDigits: 4 })
        : String(detail.value);
    case EDetailValueType.BOOLEAN:
      return null; // handled separately as a badge
    case EDetailValueType.ENUM:
      return String(detail.value);
    default:
      return String(detail.value);
  }
};

const VALUE_TYPE_ICON: Record<string, React.ReactNode> = {
  [EDetailValueType.DATE]: <Calendar className="h-3 w-3" />,
  [EDetailValueType.NUMERIC]: <Hash className="h-3 w-3" />,
  [EDetailValueType.TEXT]: <Type className="h-3 w-3" />,
  [EDetailValueType.ENUM]: <List className="h-3 w-3" />,
};

export const ActivityDetailPanel = ({
  activity,
  loading,
  onClose,
  onEdit,
  onDelete,
}: ActivityDetailPanelProps) => {
  if (!activity && !loading) return null;

  return (
    <DetailPanel
      title={activity?.taskType.label ?? 'Actividad'}
      subtitle={activity ? formatDate(activity.performedAt) : undefined}
      onClose={onClose}
      isLoading={loading && !activity}
      headerActions={
        activity && (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(activity)}
              aria-label="Editar actividad"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(activity)}
              aria-label="Eliminar actividad"
              className="text-red-500 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )
      }
    >
      {activity && (
        <div className="space-y-4">
          <ActivityHeader activity={activity} />
          <PlotMeta activity={activity} />
          {activity.details.length > 0 && <DetailsList details={activity.details} />}
          {activity.notes && (
            <section className="rounded-2xl border border-gray-100 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Notas</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-900">
                {activity.notes}
              </p>
            </section>
          )}
        </div>
      )}
    </DetailPanel>
  );
};

interface SectionProps {
  activity: FieldTaskResponse;
}

const ActivityHeader = ({ activity }: SectionProps) => (
  <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
    <span
      className={cn(
        'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl',
        taskTypeBadgeClass(activity.taskType.key),
      )}
    >
      <TaskTypeIcon taskKey={activity.taskType.key} className="h-6 w-6" />
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-xs text-gray-500">Registrada por</p>
      <p className="truncate text-sm font-semibold text-gray-900">
        {activity.performedByUser.fullName}
      </p>
      {activity.week != null && (
        <span className="mt-1 inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
          Sem. {activity.week}
        </span>
      )}
    </div>
  </div>
);

const PlotMeta = ({ activity }: SectionProps) => (
  <section className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white">
    <MetaRow label="Parcela" value={activity.plot.name} />
    {activity.subPlot && <MetaRow label="Sub-parcela" value={activity.subPlot.name} />}
    <MetaRow label="Fecha" value={formatDate(activity.performedAt)} />
    {activity.areaCoveredHa !== null && (
      <MetaRow label="Área cubierta" value={`${activity.areaCoveredHa} ha`} />
    )}
    {activity.laborDays !== null && (
      <MetaRow label="Jornales" value={String(activity.laborDays)} />
    )}
    {activity.cost !== null && (
      <MetaRow label="Costo" value={`S/ ${Number(activity.cost).toFixed(2)}`} />
    )}
  </section>
);

const DetailsList = ({ details }: { details: FieldTaskDetailResponse[] }) => (
  <section className="rounded-2xl border border-gray-100 bg-white">
    <p className="border-b border-gray-100 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
      Detalles
    </p>
    <div className="divide-y divide-gray-100">
      {details.map((d) => (
        <DetailRow key={d.detailKey} detail={d} />
      ))}
    </div>
  </section>
);

const DetailRow = ({ detail }: { detail: FieldTaskDetailResponse }) => {
  const typeIcon = VALUE_TYPE_ICON[detail.valueType];

  if (detail.value === null || detail.value === undefined) {
    return (
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <LabelWithIcon label={detail.label} icon={typeIcon} />
        <span className="text-sm text-gray-400">—</span>
      </div>
    );
  }

  if (detail.valueType === EDetailValueType.BOOLEAN) {
    const isTrue = Boolean(detail.value);
    return (
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <LabelWithIcon label={detail.label} icon={typeIcon} />
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
            isTrue
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-gray-100 text-gray-500',
          )}
        >
          {isTrue ? (
            <CheckCircle2 className="h-3 w-3" />
          ) : (
            <XCircle className="h-3 w-3" />
          )}
          {isTrue ? 'Sí' : 'No'}
        </span>
      </div>
    );
  }

  const formatted = formatDetailValue(detail) ?? '—';

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <LabelWithIcon label={detail.label} icon={typeIcon} />
      <span
        className={cn(
          'max-w-[55%] wrap-break-word text-right text-sm text-gray-900',
          detail.valueType === EDetailValueType.NUMERIC && 'tabular-nums',
        )}
      >
        {formatted}
      </span>
    </div>
  );
};

const LabelWithIcon = ({ label, icon }: { label: string; icon?: React.ReactNode }) => (
  <span className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
    {icon && <span className="text-gray-400">{icon}</span>}
    {label}
  </span>
);

const MetaRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-4 px-4 py-3">
    <span className="text-xs font-medium text-gray-500">{label}</span>
    <span className="text-sm text-gray-900">{value}</span>
  </div>
);

export default ActivityDetailPanel;
