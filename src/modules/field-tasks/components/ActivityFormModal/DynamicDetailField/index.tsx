'use client';

import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import { Input } from '@/@common/components/form/Input';
import { Select } from '@/@common/components/form/Select';
import { CheckBoxInput } from '@/@common/components/form/CheckBoxInput';
import { RibbonColorPicker } from '@/@common/components/RibbonColorPicker';
import type { IOption } from '@/@common/types/IOption';
import { EDetailValueType } from '@/@common/constants/task-types';
import type { TaskTypeDetailSchemaResponse } from '../../../services/task-type.service';
import type { ActivityFormValues } from '../../../schemas/create-field-task.schema';

interface DynamicDetailFieldProps {
  schema: TaskTypeDetailSchemaResponse;
  control: Control<ActivityFormValues>;
  errors: FieldErrors<ActivityFormValues>;
  disabled?: boolean;
}

/**
 * Renderiza un campo del form derivado de un `task_type_detail_schema`.
 * Prioridad: `validationRules.widget` > `valueType`. Esto permite que el backend
 * pida widgets ricos (ribbon_color, time) sin forzar al frontend a inferirlos.
 */
export const DynamicDetailField = ({
  schema,
  control,
  errors,
  disabled,
}: DynamicDetailFieldProps) => {
  const name = `details.${schema.detailKey}` as const;
  const errorMsg = (errors.details as Record<string, { message?: string }> | undefined)?.[
    schema.detailKey
  ]?.message;
  const isOptional = !schema.isRequired;
  const widget = schema.validationRules?.widget;

  // ── Widgets especiales (override por validationRules.widget) ─────────────
  if (widget === 'ribbon_color') {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <RibbonColorPicker
            label={schema.label}
            isOptional={isOptional}
            disabled={disabled}
            error={errorMsg}
            value={(field.value as string) ?? ''}
            onChange={field.onChange}
          />
        )}
      />
    );
  }

  if (widget === 'time') {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Input
            label={schema.label}
            isOptional={isOptional}
            type="time"
            error={errorMsg}
            disabled={disabled}
            value={typeof field.value === 'string' ? field.value : ''}
            onChange={field.onChange}
          />
        )}
      />
    );
  }

  // ── Renderers por valueType (default) ────────────────────────────────────
  if (schema.valueType === EDetailValueType.ENUM) {
    // Las options vienen del nuevo contrato: [{ key, label, sortOrder }]
    const opts: IOption[] = [...schema.options]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((o) => ({ value: o.key, label: o.label }));

    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Select
            label={schema.label}
            isOptional={isOptional}
            isDisabled={disabled}
            isClearable={isOptional}
            error={errorMsg}
            options={opts}
            value={opts.find((o) => o.value === field.value) ?? null}
            onChange={(opt) => field.onChange((opt as IOption | null)?.value ?? '')}
            placeholder="Selecciona una opción"
            menuPortalTarget={
              typeof document !== 'undefined' ? document.getElementById('overlays') : undefined
            }
          />
        )}
      />
    );
  }

  if (schema.valueType === EDetailValueType.BOOLEAN) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <CheckBoxInput
            label={schema.label}
            checked={Boolean(field.value)}
            onCheckedChange={(checked) => field.onChange(checked)}
            error={errorMsg}
          />
        )}
      />
    );
  }

  if (schema.valueType === EDetailValueType.DATE) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Input
            label={schema.label}
            isOptional={isOptional}
            type="date"
            error={errorMsg}
            disabled={disabled}
            value={typeof field.value === 'string' ? field.value : ''}
            onChange={field.onChange}
          />
        )}
      />
    );
  }

  if (schema.valueType === EDetailValueType.NUMERIC) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Input
            label={schema.label}
            isOptional={isOptional}
            type="number"
            step="any"
            min={schema.validationRules?.min ?? 0}
            placeholder="0"
            error={errorMsg}
            disabled={disabled}
            value={field.value === null || field.value === undefined ? '' : String(field.value)}
            onChange={(e) => field.onChange(e.target.value)}
          />
        )}
      />
    );
  }

  // TEXT (default)
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Input
          label={schema.label}
          isOptional={isOptional}
          placeholder={`Ingresa ${schema.label.toLowerCase()}`}
          error={errorMsg}
          disabled={disabled}
          value={typeof field.value === 'string' ? field.value : ''}
          onChange={field.onChange}
        />
      )}
    />
  );
};

export default DynamicDetailField;
