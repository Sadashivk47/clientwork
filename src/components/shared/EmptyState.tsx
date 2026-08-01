import React from 'react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  iconName?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No tools found',
  description = 'Your inventory is currently empty. Start tracking your precision manufacturing equipment and heavy machinery by adding your first item.',
  actionText = 'Add your first tool',
  onAction,
  iconName = 'inventory_2',
}) => {
  return (
    <div className="w-full flex flex-col items-center justify-center text-center py-16 px-4 animate-in fade-in duration-300">
      <div className="relative w-full max-w-2xl mx-auto flex flex-col items-center">
        {/* Decorative background blur */}
        <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 bg-surface-container-low rounded-full blur-3xl opacity-50"></div>
        </div>

        {/* Main Illustration Card */}
        <div className="w-full max-w-xs aspect-square bg-surface border border-surface-variant rounded-xl flex items-center justify-center mb-8 shadow-sm relative overflow-hidden group">
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'radial-gradient(#1b1c1c 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          ></div>
          <div className="relative flex flex-col items-center justify-center transition-transform duration-500 group-hover:scale-105">
            <div className="p-6 bg-surface-container-lowest rounded-full border border-surface-variant/50 shadow-inner">
              <span className="material-symbols-outlined text-primary text-[64px]">{iconName}</span>
            </div>
            <div className="absolute -top-3 -right-3 w-12 h-12 bg-surface border border-surface-variant rounded-lg flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-outline text-[20px]">search</span>
            </div>
          </div>
        </div>

        {/* Text Content */}
        <div className="space-y-3 max-w-md">
          <h2 className="font-headline-md text-2xl font-bold text-on-surface">{title}</h2>
          <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">{description}</p>
        </div>

        {/* CTA */}
        {onAction && (
          <div className="mt-8">
            <button
              onClick={onAction}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-lg font-label-md text-sm font-semibold cursor-pointer active:scale-95 transition-all shadow-sm hover:bg-primary-container"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              {actionText}
            </button>
          </div>
        )}

        {/* Quick Shortcuts */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-xl opacity-75">
          <div className="p-4 rounded-xl border border-dashed border-outline-variant flex flex-col items-center gap-1 text-center bg-surface-container-lowest/50">
            <span className="material-symbols-outlined text-secondary text-[20px]">upload_file</span>
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Bulk Import</p>
          </div>
          <div className="p-4 rounded-xl border border-dashed border-outline-variant flex flex-col items-center gap-1 text-center bg-surface-container-lowest/50">
            <span className="material-symbols-outlined text-secondary text-[20px]">qr_code_scanner</span>
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Scan Label</p>
          </div>
          <div className="p-4 rounded-xl border border-dashed border-outline-variant flex flex-col items-center gap-1 text-center bg-surface-container-lowest/50">
            <span className="material-symbols-outlined text-secondary text-[20px]">sync</span>
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">Sync ERP</p>
          </div>
        </div>
      </div>
    </div>
  );
};
