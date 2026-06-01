'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuthContext } from '@/modules/auth/context/auth.context';
import { useBoolean } from '@/@common/hooks/useBoolean';
import { useConfirmModal } from '@/@common/hooks/useConfirmModal';
import { useListPlots } from '@/modules/plots/hooks/useListPlots';
import { useListFieldTasks } from '@/modules/field-tasks/hooks/useListFieldTasks';
import { useDeleteFieldTask } from '@/modules/field-tasks/hooks/useDeleteFieldTask';
import { useGetFieldTask } from '@/modules/field-tasks/hooks/useGetFieldTask';
import { useListTaskTypes } from '@/modules/field-tasks/hooks/useListTaskTypes';
import { ActivityChipFilters, ALL_FILTER_KEY } from '@/modules/field-tasks/components/ActivityChipFilters';
import { ActivityList } from '@/modules/field-tasks/components/ActivityList';
import { ActivityDetailPanel } from '@/modules/field-tasks/components/ActivityDetailPanel';
import { ActivityFormModal } from '@/modules/field-tasks/components/ActivityFormModal';
import { Button } from '@/components/ui/button';
import { BANANA_PRIMARY_TASK_TYPE_KEYS } from '@/@common/constants/task-types';
import type { FieldTaskResponse } from '@/modules/field-tasks/services/field-task.service';
import type { PlotResponse } from '@/modules/plots/services/plot.service';

const PLOT_PAGE_LIMIT = 100;
const ACTIVITIES_LIMIT = 100;

/**
 * Página de actividades genéricas (field_tasks EAV).
 * Lista paginada por parcela con filtro de chips por task_type. Soporta detalle lateral,
 * crear/editar vía wizard de 2 pasos y eliminar con confirmación.
 */
const ActividadesPage = () => {
  const { user, isSuperadmin } = useAuthContext();
  const cooperativeId = user?.cooperatives?.[0]?.cooperativeId;

  const ListPlots = useListPlots();
  const ListTaskTypes = useListTaskTypes();
  const ListActivities = useListFieldTasks();
  const DeleteActivity = useDeleteFieldTask();
  const GetActivity = useGetFieldTask();
  const showForm = useBoolean();
  const { confirm, dialog } = useConfirmModal();

  const [activeFilter, setActiveFilter] = useState<string | null>(ALL_FILTER_KEY);
  const [editTarget, setEditTarget] = useState<FieldTaskResponse | undefined>();
  const [openDetailId, setOpenDetailId] = useState<string | null>(null);

  const plots: Array<Pick<PlotResponse, 'id' | 'name' | 'areaHectares'> & { cropType?: PlotResponse['cropType'] }> = useMemo(
    () => (ListPlots.data?.items ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      areaHectares: p.areaHectares,
      cropType: p.cropType,
    })),
    [ListPlots.data],
  );

  /** Task types filtrados a las labores principales de banano para los chips de filtro. */
  const filteredTaskTypes = useMemo(
    () => (ListTaskTypes.data ?? []).filter((tt) => BANANA_PRIMARY_TASK_TYPE_KEYS.includes(tt.key)),
    [ListTaskTypes.data],
  );

  const selectedPlotId = plots[0]?.id ?? '';

  useEffect(() => {
    if (!user) return;
    ListTaskTypes.handler();
    ListPlots.handler({
      cooperativeId,
      ownerUserId: isSuperadmin ? undefined : user.id,
      limit: PLOT_PAGE_LIMIT,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cooperativeId, user?.id, isSuperadmin]);

  useEffect(() => {
    if (!selectedPlotId) return;
    ListActivities.handler(selectedPlotId, {
      taskTypeKey: activeFilter ?? undefined,
      limit: ACTIVITIES_LIMIT,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPlotId, activeFilter]);

  const activitiesData = ListActivities.data?.items ?? [];

  const handleSaved = (item: FieldTaskResponse) => {
    ListActivities.onUpsert(item);
    if (openDetailId === item.id) GetActivity.handler(item.id);
  };

  const openCreate = () => {
    setEditTarget(undefined);
    showForm.on();
  };

  const openEdit = (activity: FieldTaskResponse) => {
    setEditTarget(activity);
    showForm.on();
  };

  const openDetail = (activity: FieldTaskResponse) => {
    setOpenDetailId(activity.id);
    GetActivity.handler(activity.id);
  };

  const closeDetail = () => setOpenDetailId(null);

  const handleDelete = async (activity: FieldTaskResponse) => {
    const ok = await confirm({
      title: '¿Eliminar actividad?',
      description: `La actividad "${activity.taskType.label}" se eliminará. Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      variant: 'destructive',
    });
    if (!ok) return;
    await DeleteActivity.handler(activity.id);
    ListActivities.onRemove(activity.id);
    if (openDetailId === activity.id) closeDetail();
  };

  const activeDetail =
    GetActivity.data?.id === openDetailId ? GetActivity.data : null;

  const noPlot = !selectedPlotId && !ListPlots.loading;

  return (
    <>
      <div className="space-y-5">
        <header className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">Actividades</h1>
            <p className="mt-0.5 text-xs text-gray-600 sm:text-sm">
              Registra y revisa cualquier labor agrícola: enfunde, riego, abono, cosecha y más.
            </p>
          </div>
          <Button
            type="button"
            onClick={openCreate}
            disabled={plots.length === 0}
            size="lg"
            className="shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nueva actividad</span>
          </Button>
        </header>

        {noPlot ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-16 text-center">
            <p className="text-sm font-medium text-gray-700">No hay parcelas disponibles</p>
            <p className="mt-1 text-xs text-gray-500">
              Crea una parcela primero para empezar a registrar actividades.
            </p>
          </div>
        ) : (
          <>
            <ActivityChipFilters
              taskTypes={filteredTaskTypes}
              activeKey={activeFilter}
              onChange={setActiveFilter}
            />
            <ActivityList
              activities={activitiesData}
              loading={ListActivities.loading}
              activeId={openDetailId ?? undefined}
              onSelect={openDetail}
            />
          </>
        )}
      </div>

      <ActivityFormModal
        open={showForm.active}
        onClose={showForm.off}
        onSaved={handleSaved}
        plots={plots}
        activity={editTarget}
        defaultPlotId={selectedPlotId || undefined}
      />

      {openDetailId && (
        <ActivityDetailPanel
          activity={activeDetail}
          loading={GetActivity.loading}
          onClose={closeDetail}
          onEdit={(a) => {
            closeDetail();
            openEdit(a);
          }}
          onDelete={handleDelete}
        />
      )}

      {dialog}
    </>
  );
};

export default ActividadesPage;
