import React from 'react';
import { useAuth } from '../../hooks/useAuth';

interface HeaderProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onNavigate,
  isSidebarCollapsed,
  onToggleSidebar,
}) => {
  const { user, logout } = useAuth();

  return (
    <header className="fixed top-0 w-full z-50 bg-surface border-b border-surface-variant flex justify-between items-center h-16 px-4 md:px-6 max-w-full">
      <div className="flex items-center gap-3">
        {/* Hamburger Menu Toggle Button */}
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-on-surface hover:bg-surface-container-high transition-colors focus:outline-none flex items-center justify-center active:scale-95"
          title={isSidebarCollapsed ? "Expand menu" : "Collapse menu"}
          aria-label="Toggle navigation menu"
        >
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>

        {/* Brand Logo & Title */}
        <div
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer active:scale-95 transition-transform"
        >
          <div className="w-9 h-9 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-primary text-2xl font-bold">precision_manufacturing</span>
          </div>
          <h1 className="text-lg md:text-xl font-bold text-on-surface tracking-tight">Tool Inventory</h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* User profile dropdown / avatar */}
        {user ? (
          <div className="flex items-center gap-3">
            <div
              className="group relative flex items-center gap-2 cursor-pointer"
              title={`${user.name} (${user.role})`}
            >
              <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-bold text-xs border border-outline-variant overflow-hidden">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  user.name.split(' ').map((n) => n[0]).join('')
                )}
              </div>
              <span className="hidden lg:block text-xs font-semibold text-on-surface">{user.name}</span>
            </div>

            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 rounded-full hover:bg-error-container hover:text-on-error-container text-secondary transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => onNavigate('login')}
            className="text-xs font-bold text-primary hover:underline"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
