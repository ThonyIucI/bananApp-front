import {
  Package2,
  Sprout,
  Scissors,
  Droplets,
  Leaf,
  Bug,
  Ruler,
  TreePine,
  Mountain,
  Wheat,
  FlaskConical,
  ClipboardList,
  Wind,
  Shield,
  type LucideIcon,
} from 'lucide-react';
import { ETaskTypeKey } from '@/@common/constants/task-types';
import { cn } from '@/lib/utils';

interface TaskTypeIconProps {
  taskKey: string;
  className?: string;
}

interface IconConfig {
  Icon: LucideIcon;
  /** Clases de fondo + texto para el contenedor circular. */
  badgeClass: string;
}

const ICON_BY_KEY: Record<string, IconConfig> = {
  [ETaskTypeKey.BUNDLING]: { Icon: Package2, badgeClass: 'bg-amber-100 text-amber-700' },
  [ETaskTypeKey.HARVEST]: { Icon: Sprout, badgeClass: 'bg-emerald-100 text-emerald-700' },
  [ETaskTypeKey.PRUNING]: { Icon: Scissors, badgeClass: 'bg-rose-100 text-rose-700' },
  [ETaskTypeKey.IRRIGATION]: { Icon: Droplets, badgeClass: 'bg-sky-100 text-sky-700' },
  [ETaskTypeKey.FERTILIZATION_ORGANIC]: { Icon: Leaf, badgeClass: 'bg-lime-100 text-lime-700' },
  [ETaskTypeKey.FERTILIZATION_FOLIAR]: { Icon: Wind, badgeClass: 'bg-teal-100 text-teal-700' },
  [ETaskTypeKey.PEST_CONTROL_BIOLOGICAL]: { Icon: Bug, badgeClass: 'bg-orange-100 text-orange-700' },
  [ETaskTypeKey.MEASUREMENT]: { Icon: Ruler, badgeClass: 'bg-violet-100 text-violet-700' },
  [ETaskTypeKey.PLANTING]: { Icon: TreePine, badgeClass: 'bg-green-100 text-green-700' },
  [ETaskTypeKey.WEEDING]: { Icon: Scissors, badgeClass: 'bg-yellow-100 text-yellow-700' },
  [ETaskTypeKey.MULCHING]: { Icon: Mountain, badgeClass: 'bg-stone-100 text-stone-700' },
  [ETaskTypeKey.COVER_CROP_SEEDING]: { Icon: Wheat, badgeClass: 'bg-lime-100 text-lime-700' },
  [ETaskTypeKey.SOIL_ANALYSIS]: { Icon: FlaskConical, badgeClass: 'bg-indigo-100 text-indigo-700' },
  [ETaskTypeKey.SAP_ANALYSIS]: { Icon: FlaskConical, badgeClass: 'bg-purple-100 text-purple-700' },
  [ETaskTypeKey.NECK_PROTECTOR]: { Icon: Shield, badgeClass: 'bg-cyan-100 text-cyan-700' },
};

const FALLBACK: IconConfig = { Icon: ClipboardList, badgeClass: 'bg-gray-100 text-gray-700' };

/**
 * Icono representativo de un task_type. Devuelve solo el `<svg>`; el contenedor
 * con badgeClass se construye fuera (ver `taskTypeBadgeClass`).
 */
export const TaskTypeIcon = ({ taskKey, className }: TaskTypeIconProps) => {
  const { Icon } = ICON_BY_KEY[taskKey] ?? FALLBACK;
  return <Icon className={cn('h-5 w-5', className)} strokeWidth={1.8} />;
};

/**
 * Devuelve las clases del contenedor circular del ícono para un task_type.
 * Útil cuando se renderiza el ícono dentro de un wrapper estilizado.
 */
export const taskTypeBadgeClass = (taskKey: string): string =>
  (ICON_BY_KEY[taskKey] ?? FALLBACK).badgeClass;

export default TaskTypeIcon;
