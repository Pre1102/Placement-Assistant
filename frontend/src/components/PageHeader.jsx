import React from 'react';

export default function PageHeader({ title, description, icon: Icon, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
              <Icon className="w-5 h-5" />
            </div>
          )}
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-950">{title}</h1>
        </div>
        {description && <p className="mt-1.5 text-sm text-slate-500 sm:ml-[52px]">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
