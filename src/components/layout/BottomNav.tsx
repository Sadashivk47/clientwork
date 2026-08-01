import React from 'react';

interface BottomNavProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onNavigate }) => {
  return (
    <nav className="md:hidden fixed bottom-0 w-full z-50 h-20 bg-surface border-t border-surface-variant flex justify-around items-center px-2 pb-safe shadow-lg">
      <button
        onClick={() => onNavigate('dashboard')}
        className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
          currentTab === 'dashboard'
            ? 'text-primary font-bold'
            : 'text-secondary hover:bg-surface-container-low'
        }`}
      >
        <span className="material-symbols-outlined text-[24px]">home</span>
        <span className="text-[11px] font-medium mt-0.5">Home</span>
      </button>

      <button
        onClick={() => onNavigate('tools')}
        className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
          currentTab === 'tools' || currentTab === 'tool-detail' || currentTab === 'add-tool'
            ? 'text-primary font-bold'
            : 'text-secondary hover:bg-surface-container-low'
        }`}
      >
        <span className="material-symbols-outlined text-[24px]">inventory_2</span>
        <span className="text-[11px] font-medium mt-0.5">Inventory</span>
      </button>

      <button
        onClick={() => onNavigate('active-loans')}
        className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
          currentTab === 'active-loans'
            ? 'text-primary font-bold'
            : 'text-secondary hover:bg-surface-container-low'
        }`}
      >
        <span className="material-symbols-outlined text-[24px]">handshake</span>
        <span className="text-[11px] font-medium mt-0.5">Loans</span>
      </button>

      <button
        onClick={() => onNavigate('loan-history')}
        className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
          currentTab === 'loan-history'
            ? 'text-primary font-bold'
            : 'text-secondary hover:bg-surface-container-low'
        }`}
      >
        <span className="material-symbols-outlined text-[24px]">history</span>
        <span className="text-[11px] font-medium mt-0.5">History</span>
      </button>

      <button
        onClick={() => onNavigate('staff')}
        className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
          currentTab === 'staff'
            ? 'text-primary font-bold'
            : 'text-secondary hover:bg-surface-container-low'
        }`}
      >
        <span className="material-symbols-outlined text-[24px]">settings_applications</span>
        <span className="text-[11px] font-medium mt-0.5">Admin</span>
      </button>
    </nav>
  );
};
