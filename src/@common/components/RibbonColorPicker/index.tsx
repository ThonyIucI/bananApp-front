'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  RIBBON_COLORS,
  RIBBON_COLOR_HEX,
  RIBBON_COLOR_LABELS,
  type RibbonColor,
} from '@/@common/constants/ribbon-colors';

interface RibbonColorPickerProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  isOptional?: boolean;
  /** Limita los colores mostrados; por defecto usa todos los del ciclo + especial. */
  colors?: ReadonlyArray<string>;
}

/**
 * Selector visual de color de cinta — grid de chips circulares con label.
 * Compatible con `react-hook-form` vía Controller pasando `value` y `onChange`.
 * Reutilizado por `BundlingFormModal` (single mode) y por `DynamicDetailField`
 * cuando un `task_type_detail_schema` tiene `validationRules.widget = 'ribbon_color'`.
 */
export const RibbonColorPicker = ({
  label,
  value,
  onChange,
  error,
  disabled,
  isOptional,
  colors = RIBBON_COLORS,
}: RibbonColorPickerProps) => (
  <div className="w-full">
    {label && (
      <label className="mb-2 flex items-center justify-between text-sm font-medium text-gray-700">
        <span>{label}</span>
        {isOptional && (
          <Badge variant="secondary" className="text-xs">
            Opcional
          </Badge>
        )}
      </label>
    )}

    <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-6">
      {colors.map((color) => {
        const isSelected = value === color;
        const hex = RIBBON_COLOR_HEX[color as RibbonColor] ?? '#d1d5db';
        const labelText = RIBBON_COLOR_LABELS[color as RibbonColor] ?? color;

        return (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            disabled={disabled}
            aria-pressed={isSelected}
            aria-label={`Color ${labelText}`}
            className={cn(
              'flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 p-1.5 transition-colors',
              'disabled:cursor-not-allowed disabled:opacity-50',
              isSelected
                ? 'border-[#27ae60] bg-[#27ae60]/5'
                : 'border-transparent hover:bg-gray-50',
            )}
          >
            <span
              className="h-6 w-6 rounded-full border border-black/10 shadow-sm"
              style={{ backgroundColor: hex }}
            />
            <span className="text-center text-[10px] font-medium text-gray-700">
              {labelText}
            </span>
          </button>
        );
      })}
    </div>

    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

export default RibbonColorPicker;
