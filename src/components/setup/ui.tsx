import React, { useState } from 'react';
import { Check, ChevronDown, Lightbulb } from 'lucide-react';

/** Selectable card used for single (radio) or multiple (checkbox) choices. */
export const ChoiceCard: React.FC<{
  selected: boolean;
  onClick: () => void;
  title: string;
  description?: string;
  meta?: string;
  multi?: boolean;
  children?: React.ReactNode;
}> = ({ selected, onClick, title, description, meta, multi = false, children }) => (
  <button
    type="button"
    role={multi ? 'checkbox' : 'radio'}
    aria-checked={selected}
    onClick={onClick}
    className={`group w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3730A3] ${
      selected
        ? 'border-[#3730A3] bg-indigo-50/60 shadow-[0_0_0_1px_#3730A3]'
        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
    }`}
  >
    <span className="flex items-start gap-2.5">
      <span
        className={`mt-0.5 w-4 h-4 shrink-0 flex items-center justify-center border ${
          multi ? 'rounded' : 'rounded-full'
        } ${selected ? 'bg-[#3730A3] border-[#3730A3] text-white' : 'border-slate-300 bg-white'}`}
        aria-hidden="true"
      >
        {selected && <Check className="w-3 h-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-bold text-slate-900 leading-snug">{title}</span>
        {description && <span className="block mt-0.5 text-xs text-slate-600 leading-snug">{description}</span>}
        {meta && <span className="block mt-1 text-[11px] text-slate-400 leading-snug">{meta}</span>}
        {children}
      </span>
    </span>
  </button>
);

/** A labelled block with an optional helper line. */
export const Field: React.FC<{
  label: string;
  htmlFor?: string;
  help?: string;
  optional?: boolean;
  children: React.ReactNode;
}> = ({ label, htmlFor, help, optional, children }) => (
  <div className="space-y-1.5">
    <div>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="text-[13px] font-bold text-slate-900">
          {label}
        </label>
      ) : (
        <p className="text-[13px] font-bold text-slate-900">{label}</p>
      )}
      {optional && <span className="ml-1.5 text-[11px] font-normal text-slate-400">optional</span>}
      {help && <p className="text-xs text-slate-500 leading-snug mt-0.5">{help}</p>}
    </div>
    {children}
  </div>
);

export const inputClass =
  'w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3730A3]/30 focus:border-[#3730A3]';

/** "Why this matters" teaching callout. */
export const WhyCallout: React.FC<{ why: string; source: string }> = ({ why, source }) => {
  const [showSource, setShowSource] = useState(false);
  return (
    <aside className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3">
      <p className="flex items-start gap-2 text-xs text-amber-950 leading-relaxed">
        <Lightbulb className="w-4 h-4 mt-px text-amber-500 shrink-0" />
        <span>
          <strong className="font-bold">Why this matters. </strong>
          {why}
        </span>
      </p>
      <button
        type="button"
        onClick={() => setShowSource((v) => !v)}
        aria-expanded={showSource}
        className="mt-1 ml-6 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800/80 hover:text-amber-950 cursor-pointer"
      >
        Where this comes from
        <ChevronDown className={`w-3 h-3 transition-transform ${showSource ? 'rotate-180' : ''}`} />
      </button>
      {showSource && <p className="mt-1 ml-6 text-[11px] text-amber-900/80">{source}</p>}
    </aside>
  );
};

/** A section inside a step with a title and short explanation. */
export const StepSection: React.FC<{ title: string; intro?: string; children: React.ReactNode }> = ({
  title,
  intro,
  children,
}) => (
  <section className="space-y-3">
    <div>
      <h3 className="font-display text-[15px] font-bold text-slate-900">{title}</h3>
      {intro && <p className="text-xs text-slate-500 leading-relaxed mt-0.5">{intro}</p>}
    </div>
    {children}
  </section>
);
