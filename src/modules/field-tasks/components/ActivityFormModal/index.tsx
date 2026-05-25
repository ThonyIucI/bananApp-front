'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Modal } from '@/@common/components/modals/Modal';
import { ConfirmCloseDialog } from '@/@common/components/modals/ConfirmCloseDialog';
import { Input } from '@/@common/components/form/Input';
import { Select } from '@/@common/components/form/Select';
import { Button } from '@/components/ui/button';
import { useBoolean } from '@/@common/hooks/useBoolean';
import { useAuthContext } from '@/modules/auth/context/auth.context';
import { useListTaskTypes } from '../../hooks/useListTaskTypes';
import { useCreateFieldTask } from '../../hooks/useCreateFieldTask';
import { useUpdateFieldTask } from '../../hooks/useUpdateFieldTask';
import { useGetPlot } from '@/modules/plots/hooks/useGetPlot';
import {
  ACTIVITY_FORM_DEFAULT_VALUES,
  buildActivitySchema,
  type ActivityFormValues,
} from '../../schemas/create-field-task.schema';
import type {
  FieldTaskResponse,
  CreateFieldTaskPayload,
  UpdateFieldTaskPayload,
  FieldTaskDetailPayload,
} from '../../services/field-task.service';
import type { PlotResponse } from '@/modules/plots/services/plot.service';
import type { IOption } from '@/@common/types/IOption';
import { todayIso } from '@/@common/utils/date';
import { EDetailValueType } from '@/@common/constants/task-types';
import { StepHeader } from './StepHeader';
import { TaskTypeGrid } from './TaskTypeGrid';
import { DynamicDetailField } from './DynamicDetailField';

interface ActivityFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (task: FieldTaskResponse) => void;
  /** Lista de parcelas disponibles para el usuario. Se filtran por cropType.key del seleccionado. */
  plots: Array<Pick<PlotResponse, 'id' | 'name'> & { cropType?: { id: string; key: string; label: string } | null }>;
  /** Actividad existente (edit). Cuando se pasa, salta al step de detalles directamente. */
  activity?: FieldTaskResponse;
  /** Pre-selecciona una parcela (útil cuando se abre desde un detalle de parcela). */
  defaultPlotId?: string;
}

const STEP_COUNT = 2;
const STEP_TYPE = 0;
const STEP_DETAILS = 1;

/** Convierte detalles EAV existentes (edit) a la forma `details[detailKey] = value`. */
const detailsFromActivity = (activity?: FieldTaskResponse): Record<string, string | number | boolean | null> => {
  if (!activity) return {};
  const map: Record<string, string | number | boolean | null> = {};
  for (const d of activity.details) {
    const value =
      d.valueText ?? d.valueNumeric ?? d.valueDate ?? d.valueBoolean ?? null;
    map[d.detailKey] = value;
  }
  return map;
};

/**
 * Wizard de 2 pasos para crear/editar una actividad agrícola.
 * - Step 0: grid de tipos de actividad disponibles (filtrados por crop_type de la parcela).
 * - Step 1: parcela + fecha + ejecutor + detalles dinámicos según el task_type.
 *
 * En modo edición arranca directo en Step 1; el tipo no es editable post-creación.
 */
export const ActivityFormModal = ({
  open,
  onClose,
  onSaved,
  plots,
  activity,
  defaultPlotId,
}: ActivityFormModalProps) => {
  const isEdit = !!activity;
  const { user } = useAuthContext();
  const showConfirmClose = useBoolean();
  const [currentStep, setCurrentStep] = useState<number>(STEP_TYPE);
  const ListTaskTypes = useListTaskTypes();
  const CreateTask = useCreateFieldTask();
  const UpdateTask = useUpdateFieldTask();
  const GetPlot = useGetPlot();
  const isSaving = CreateTask.loading || UpdateTask.loading;

  const selectedTaskType = useMemo(
    () => (ListTaskTypes.data ?? []).find((t) => t.key === (activity?.taskType.key ?? undefined)),
    [ListTaskTypes.data, activity],
  );

  // ── Form con schema dinámico según el taskType activo ──────────────────────
  const detailSchemas = selectedTaskType?.detailSchemas ?? [];
  const activitySchema = useMemo(
    () => buildActivitySchema(detailSchemas),
    [detailSchemas],
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: ACTIVITY_FORM_DEFAULT_VALUES,
  });

  const watchedTaskTypeKey = watch('taskTypeKey');
  const watchedPlotId = watch('plotId');

  const activeTaskType = useMemo(
    () => (ListTaskTypes.data ?? []).find((t) => t.key === watchedTaskTypeKey),
    [ListTaskTypes.data, watchedTaskTypeKey],
  );

  const currentPlot = useMemo(
    () => plots.find((p) => p.id === watchedPlotId),
    [plots, watchedPlotId],
  );

  // ── Carga de detail panel del plot (para subPlots cuando hay) ──────────────
  useEffect(() => {
    if (!open || !watchedPlotId) return;
    GetPlot.handler(watchedPlotId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, watchedPlotId]);

  // ── Carga de task_types según el cropType de la parcela seleccionada ──────
  useEffect(() => {
    if (!open) return;
    const cropTypeKey = currentPlot?.cropType?.key;
    ListTaskTypes.handler(cropTypeKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentPlot?.cropType?.key]);

  // ── Reset al abrir ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!open) return;

    if (isEdit && activity) {
      reset({
        plotId: activity.plot.id,
        subPlotId: activity.subPlot?.id ?? '',
        taskTypeKey: activity.taskType.key,
        performedAt: activity.performedAt.slice(0, 10),
        performedByUserId: activity.performedByUser.id,
        areaCoveredHa: activity.areaCoveredHa != null ? String(activity.areaCoveredHa) : '',
        cost: activity.cost != null ? String(activity.cost) : '',
        notes: activity.notes ?? '',
        details: detailsFromActivity(activity),
      });
      setCurrentStep(STEP_DETAILS);
    } else {
      reset({
        ...ACTIVITY_FORM_DEFAULT_VALUES,
        plotId: defaultPlotId ?? '',
        performedAt: todayIso(),
        performedByUserId: user?.id ?? '',
      });
      setCurrentStep(STEP_TYPE);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activity?.id]);

  // ── Cierre ─────────────────────────────────────────────────────────────────
  const tryClose = () => {
    if (isDirty) showConfirmClose.on();
    else onClose();
  };

  const goBack = () => setCurrentStep((s) => Math.max(0, s - 1));
  const goNext = () => setCurrentStep((s) => Math.min(STEP_COUNT - 1, s + 1));

  // ── Selección de tipo en step 0 ────────────────────────────────────────────
  const handleSelectTaskType = (taskKey: string) => {
    setValue('taskTypeKey', taskKey, { shouldDirty: true });
    goNext();
  };

  // ── Submit final ───────────────────────────────────────────────────────────
  const onSubmit = async (v: ActivityFormValues) => {
    const details: FieldTaskDetailPayload[] = detailSchemas.map((schema) => {
      const raw = v.details[schema.detailKey];
      switch (schema.valueType) {
        case EDetailValueType.NUMERIC:
          return {
            detailKey: schema.detailKey,
            valueNumeric: raw === '' || raw === null || raw === undefined ? null : Number(raw),
          };
        case EDetailValueType.DATE:
          return {
            detailKey: schema.detailKey,
            valueDate: typeof raw === 'string' && raw ? raw : null,
          };
        case EDetailValueType.BOOLEAN:
          return {
            detailKey: schema.detailKey,
            valueBoolean: Boolean(raw),
          };
        case EDetailValueType.ENUM:
        case EDetailValueType.TEXT:
        default:
          return {
            detailKey: schema.detailKey,
            valueText: typeof raw === 'string' && raw ? raw : null,
          };
      }
    });

    if (isEdit) {
      const payload: UpdateFieldTaskPayload = {
        subPlotId: v.subPlotId || null,
        performedAt: v.performedAt,
        areaCoveredHa: v.areaCoveredHa ? Number(v.areaCoveredHa) : null,
        cost: v.cost ? Number(v.cost) : null,
        notes: v.notes.trim() || null,
        details,
      };
      const result = await UpdateTask.handler(activity!.id, payload);
      if (result) {
        onSaved(result);
        onClose();
      }
      return;
    }

    const payload: CreateFieldTaskPayload = {
      taskTypeKey: v.taskTypeKey,
      performedAt: v.performedAt,
      performedByUserId: v.performedByUserId,
      subPlotId: v.subPlotId || null,
      areaCoveredHa: v.areaCoveredHa ? Number(v.areaCoveredHa) : null,
      cost: v.cost ? Number(v.cost) : null,
      notes: v.notes.trim() || null,
      details,
    };
    const result = await CreateTask.handler(v.plotId, payload);
    if (result) {
      onSaved(result);
      onClose();
    }
  };

  // ── Opciones ───────────────────────────────────────────────────────────────
  const plotOptions: IOption[] = useMemo(
    () => plots.map((p) => ({ value: p.id, label: p.name })),
    [plots],
  );

  const subPlotOptions: IOption[] = useMemo(() => {
    const subs = GetPlot.data?.subPlots ?? [];
    return subs.map((s) => ({ value: s.id, label: s.name }));
  }, [GetPlot.data]);

  const hasSubPlots = subPlotOptions.length > 0;
  const showAreaCovered =
    activeTaskType?.key !== 'measurement' &&
    activeTaskType?.key !== 'soil_analysis';

  return (
    <>
      <Modal
        open={open}
        onClose={tryClose}
        title={isEdit ? 'Editar actividad' : 'Nueva actividad'}
        footer={
          <div className="flex w-full items-center gap-2 sm:w-auto">
            {currentStep === STEP_TYPE ? (
              <Button
                type="button"
                variant="outline"
                onClick={tryClose}
                disabled={isSaving}
                className="flex-1 sm:flex-none"
                size="lg"
              >
                Cancelar
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={isEdit ? tryClose : goBack}
                disabled={isSaving}
                className="flex-1 sm:flex-none"
                size="lg"
              >
                {!isEdit && <ChevronLeft className="mr-1 h-4 w-4" />}
                {isEdit ? 'Cancelar' : 'Volver'}
              </Button>
            )}

            {currentStep === STEP_DETAILS ? (
              <Button
                type="submit"
                form="activity-form"
                disabled={isSaving || (isEdit && !isDirty)}
                isLoading={isSaving}
                className="flex-1 sm:flex-none"
                size="lg"
              >
                {isEdit ? 'Guardar cambios' : 'Registrar actividad'}
              </Button>
            ) : (
              <Button
                type="button"
                variant="default"
                onClick={goNext}
                disabled={!watchedTaskTypeKey}
                className="flex-1 sm:flex-none"
                size="lg"
              >
                Siguiente
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
        }
      >
        {!isEdit && <StepHeader total={STEP_COUNT} current={currentStep} />}

        <form
          id="activity-form"
          onSubmit={handleSubmit(onSubmit)}
          className="mt-2"
        >
          <AnimatePresence mode="wait" initial={false}>
            {currentStep === STEP_TYPE && !isEdit ? (
              <motion.div
                key="step-type"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="space-y-3"
              >
                <p className="text-sm text-gray-600">
                  Selecciona qué tipo de actividad vas a registrar.
                  {!watchedPlotId && (
                    <>
                      {' '}Para filtrar por cultivo, primero elige la parcela en el siguiente paso.
                    </>
                  )}
                </p>
                <TaskTypeGrid
                  taskTypes={ListTaskTypes.data ?? []}
                  selectedKey={watchedTaskTypeKey}
                  loading={ListTaskTypes.loading}
                  onSelect={(tt) => handleSelectTaskType(tt.key)}
                />
              </motion.div>
            ) : (
              <motion.div
                key="step-details"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="space-y-3"
              >
                <Controller
                  name="plotId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Parcela"
                      isDisabled={isSaving || isEdit}
                      error={errors.plotId?.message}
                      options={plotOptions}
                      value={plotOptions.find((o) => o.value === field.value) ?? null}
                      onChange={(opt) => field.onChange((opt as IOption | null)?.value ?? '')}
                      placeholder="Selecciona la parcela"
                      menuPortalTarget={
                        typeof document !== 'undefined' ? document.getElementById('overlays') : undefined
                      }
                    />
                  )}
                />

                {hasSubPlots && (
                  <Controller
                    name="subPlotId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="Sub-parcela"
                        isOptional
                        isDisabled={isSaving}
                        isClearable
                        options={subPlotOptions}
                        value={subPlotOptions.find((o) => o.value === field.value) ?? null}
                        onChange={(opt) => field.onChange((opt as IOption | null)?.value ?? '')}
                        placeholder="Toda la parcela"
                        menuPortalTarget={
                          typeof document !== 'undefined' ? document.getElementById('overlays') : undefined
                        }
                      />
                    )}
                  />
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Controller
                    name="performedAt"
                    control={control}
                    render={({ field }) => (
                      <Input
                        label="Fecha de ejecución"
                        type="date"
                        max={todayIso()}
                        error={errors.performedAt?.message}
                        disabled={isSaving}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  {showAreaCovered && (
                    <Controller
                      name="areaCoveredHa"
                      control={control}
                      render={({ field }) => (
                        <Input
                          label="Área cubierta (ha)"
                          isOptional
                          type="number"
                          step="0.0001"
                          min={0}
                          placeholder="0.0000"
                          error={errors.areaCoveredHa?.message}
                          disabled={isSaving}
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  )}
                </div>

                {activeTaskType && activeTaskType.detailSchemas.length > 0 && (
                  <div className="space-y-3 rounded-2xl border border-gray-100 bg-gray-50/60 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Detalles de {activeTaskType.label}
                    </p>
                    {[...activeTaskType.detailSchemas]
                      .sort((a, b) => a.sortOrder - b.sortOrder)
                      .map((schema) => (
                        <DynamicDetailField
                          key={schema.id}
                          schema={schema}
                          control={control}
                          errors={errors}
                          disabled={isSaving}
                        />
                      ))}
                  </div>
                )}

                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => (
                    <Input
                      label="Notas"
                      isOptional
                      placeholder="Observaciones adicionales"
                      error={errors.notes?.message}
                      disabled={isSaving}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </Modal>

      {showConfirmClose.active && (
        <ConfirmCloseDialog
          onConfirm={() => {
            showConfirmClose.off();
            onClose();
          }}
          onCancel={showConfirmClose.off}
        />
      )}
    </>
  );
};

export default ActivityFormModal;
