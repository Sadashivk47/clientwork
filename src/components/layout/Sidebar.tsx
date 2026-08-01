import React from 'react';

interface SidebarProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  isCollapsed: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onNavigate, isCollapsed }) => {
  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'tools', label: 'Inventory', icon: 'inventory_2' },
    { id: 'active-loans', label: 'Active Loans', icon: 'handshake' },
    { id: 'loan-history', label: 'Loan History', icon: 'history' },
    { id: 'staff', label: 'Staff Management', icon: 'group' },
  ];

  return (
    <aside
      className={`hidden md:flex fixed left-0 top-16 bottom-0 flex-col py-4 px-3 gap-2 border-r border-surface-variant bg-surface z-40 transition-all duration-300 overflow-x-hidden ${
        isCollapsed ? 'w-20' : 'w-60'
      }`}
    >
      <div className="flex flex-col gap-1.5 w-full">
        {items.map((item) => {
          const isActive =
            currentTab === item.id ||
            (item.id === 'tools' && (currentTab === 'tool-detail' || currentTab === 'add-tool' || currentTab === 'edit-tool'));

          return (
            <div key={item.id} className="group relative w-full">
              <button
                onClick={() => onNavigate(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`flex items-center gap-3.5 px-3 py-3 rounded-xl font-medium text-sm transition-all duration-200 w-full ${
                  isCollapsed ? 'justify-center px-0' : 'justify-start'
                } ${
                  isActive
                    ? 'bg-primary-container text-on-primary-container font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[22px] shrink-0">{item.icon}</span>
                {!isCollapsed && (
                  <span className="truncate whitespace-nowrap tracking-wide">{item.label}</span>
                )}
              </button>

              {/* Tooltip when collapsed */}
              {isCollapsed && (
                <span className="absolute left-16 top-1/2 -translate-y-1/2 z-50 bg-inverse-surface text-inverse-on-surface text-xs font-medium px-2.5 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-lg">
                  {item.label}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
