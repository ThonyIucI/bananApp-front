'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { DetailPanel } from '@/@common/components/DetailPanel';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/@common/utils/date';
import { cn } from '@/lib/utils';
import {
  TaskTypeIcon,
  taskTypeBadgeClass,
} from '../TaskTypeIcon';
import type { FieldTaskResponse } from '../../services/field-task.service';
import type { TaskTypeDetailSchemaResponse } from '../../services/task-type.service';

interface ActivityDetailPanelProps {
  activity: FieldTaskResponse | null;
  loading?: boolean;
  /** detail_schemas del task_type para formatear las claves con su label legible. */
  detailSchemas?: TaskTypeDetailSchemaResponse[];
  onClose: () => void;
  onEdit: (activity: FieldTaskResponse) => void;
  onDelete: (activity: FieldTaskResponse) => void;
}

/** Formatea un FieldTaskDetail a un string legible según los schemas conocidos. */
const formatDetailValue = (
  detail: FieldTaskResponse['details'][number],
): string => {
  if (detail.valueText !== null) return detail.valueText;
  if (detail.valueNumeric !== null) return String(detail.valueNumeric);
  if (detail.valueDate !== null) return formatDate(detail.valueDate);
  if (detail.valueBoolean !== null) return detail.valueBoolean ? 'Sí' : 'No';
  return '—';
};

/** Resuelve el label legible de un detailKey usando los schemas conocidos del task_type. */
const labelFor = (
  detailKey: string,
  schemas: TaskTypeDetailSchemaResponse[] = [],
): string =>
  schemas.find((s) => s.detailKey === detailKey)?.label ?? detailKey;

export const ActivityDetailPanel = ({
  activity,
  loading,
  detailSchemas = [],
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
          <Header activity={activity} />
          <PlotMeta activity={activity} />
          <DetailsList activity={activity} detailSchemas={detailSchemas} />
          {activity.notes && (
            <section className="rounded-2xl border border-gray-100 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Notas
              </p>
              <p className="mt-2 whitespace-pre-line text-sm text-gray-900">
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

const Header = ({ activity }: SectionProps) => (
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
      <p className="text-sm text-gray-500">Registrada por</p>
      <p className="truncate text-sm font-semibold text-gray-900">
        {activity.performedByUser.fullName}
      </p>
    </div>
  </div>
);

const PlotMeta = ({ activity }: SectionProps) => (
  <section className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white">
    <Row label="Parcela" value={activity.plot.name} />
    {activity.subPlot && <Row label="Sub-parcela" value={activity.subPlot.name} />}
    <Row label="Fecha" value={formatDate(activity.performedAt)} />
    {activity.areaCoveredHa !== null && (
      <Row label="Área cubierta" value={`${activity.areaCoveredHa} ha`} />
    )}
    {activity.cost !== null && (
      <Row label="Costo" value={`S/ ${activity.cost.toFixed(2)}`} />
    )}
  </section>
);

interface DetailsListProps extends SectionProps {
  detailSchemas: TaskTypeDetailSchemaResponse[];
}

const DetailsList = ({ activity, detailSchemas }: DetailsListProps) => {
  if (activity.details.length === 0) return null;
  return (
    <section className="rounded-2xl border border-gray-100 bg-white">
      <p className="border-b border-gray-100 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
        Detalles
      </p>
      <div className="divide-y divide-gray-100">
        {activity.details.map((d) => (
          <Row
            key={d.id}
            label={labelFor(d.detailKey, detailSchemas)}
            value={formatDetailValue(d)}
          />
        ))}
      </div>
    </section>
  );
};

interface RowProps {
  label: string;
  value: string;
}

const Row = ({ label, value }: RowProps) => (
  <div className="flex items-center justify-between gap-4 px-4 py-3">
    <span className="text-xs font-medium text-gray-500">{label}</span>
    <span className="truncate text-sm text-gray-900">{value}</span>
  </div>
);

export default ActivityDetailPanel;
