import type { AgendaZoneId } from '../types/workshop';

export const ALL_ZONES: AgendaZoneId[] = ['divergent', 'groan', 'convergent', 'closure', 'break'];

export const ZONE_STYLE: Record<
  AgendaZoneId,
  { bar: string; barText: string; edge: string; chip: string; dot: string }
> = {
  divergent: {
    bar: 'bg-amber-400',
    barText: 'text-amber-950',
    edge: 'border-l-amber-400',
    chip: 'bg-amber-50 text-amber-900 ring-amber-200',
    dot: 'bg-amber-500',
  },
  groan: {
    bar: 'bg-[#4F46E5]',
    barText: 'text-white',
    edge: 'border-l-[#4F46E5]',
    chip: 'bg-indigo-50 text-indigo-900 ring-indigo-200',
    dot: 'bg-[#4F46E5]',
  },
  convergent: {
    bar: 'bg-teal-500',
    barText: 'text-white',
    edge: 'border-l-teal-500',
    chip: 'bg-teal-50 text-teal-900 ring-teal-200',
    dot: 'bg-teal-500',
  },
  closure: {
    bar: 'bg-emerald-600',
    barText: 'text-white',
    edge: 'border-l-emerald-600',
    chip: 'bg-emerald-50 text-emerald-900 ring-emerald-200',
    dot: 'bg-emerald-600',
  },
  break: {
    bar: 'bg-slate-200 bg-[repeating-linear-gradient(135deg,transparent,transparent_4px,rgba(255,255,255,0.7)_4px,rgba(255,255,255,0.7)_8px)]',
    barText: 'text-slate-600',
    edge: 'border-l-slate-300',
    chip: 'bg-slate-100 text-slate-600 ring-slate-200',
    dot: 'bg-slate-400',
  },
};
