'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PaginationProps {
  /** Página actual basada en 1. */
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  /** Etiqueta singular del recurso (ej. "parcela"). */
  itemLabel?: string;
  /** Etiqueta plural del recurso (ej. "parcelas"). */
  itemLabelPlural?: string;
  disabled?: boolean;
}

const formatRange = (currentPage: number, pageSize: number, totalItems: number) => {
  if (totalItems === 0) return { from: 0, to: 0 };
  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(from + pageSize - 1, totalItems);
  return { from, to };
};

/**
 * Controles de paginación con resumen "X – Y de Z".
 * Mobile: dos botones prev/next + texto compacto.
 * Desktop: igual + indicador de rango y total con plural del recurso.
 */
export const Pagination = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = 'elemento',
  itemLabelPlural = 'elementos',
  disabled,
}: PaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const { from, to } = formatRange(currentPage, pageSize, totalItems);
  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;
  const noun = totalItems === 1 ? itemLabel : itemLabelPlural;

  if (totalItems === 0) return null;

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm sm:flex-row"
    >
      <p className="text-xs text-gray-600 sm:text-sm">
        <span className="font-semibold text-gray-900 tabular-nums">{from}</span>
        <span className="mx-1 text-gray-400">–</span>
        <span className="font-semibold text-gray-900 tabular-nums">{to}</span>
        <span className="mx-1.5 text-gray-400">de</span>
        <span className="font-semibold text-gray-900 tabular-nums">{totalItems}</span>{' '}
        <span className="text-gray-500">{noun}</span>
      </p>

      <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={disabled || isFirst}
          className={cn('min-h-9 flex-1 sm:flex-none')}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Anterior</span>
        </Button>
        <p
          className="shrink-0 text-xs font-medium text-gray-600 tabular-nums sm:text-sm"
          aria-live="polite"
        >
          Página {currentPage} de {totalPages}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={disabled || isLast}
          className={cn('min-h-9 flex-1 sm:flex-none')}
          aria-label="Página siguiente"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
};

export default Pagination;
