import React, { useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { BottomNav } from './components/layout/BottomNav';

import { LandingPage } from './views/LandingPage';
import { LoginPage } from './views/LoginPage';
import { DashboardPage } from './views/DashboardPage';
import { ToolsPage } from './views/ToolsPage';
import { ToolDetailPage } from './views/ToolDetailPage';
import { AddEditToolPage } from './views/AddEditToolPage';
import { ActiveLoansPage } from './views/ActiveLoansPage';
import { LoanHistoryPage } from './views/LoanHistoryPage';
import { StaffManagementPage } from './views/StaffManagementPage';
import { CheckoutModal } from './views/CheckoutModal';

function MainApp() {
  const { user, initializing } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [authView, setAuthView] = useState<'landing' | 'login'>('landing');
  const [selectedToolId, setSelectedToolId] = useState<string>('');
  const [checkoutModalOpen, setCheckoutModalOpen] = useState<boolean>(false);
  const [checkoutToolId, setCheckoutToolId] = useState<string | undefined>(undefined);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  const handleNavigate = (tab: string, param?: any) => {
    setCurrentTab(tab);
    if (tab === 'tool-detail' || tab === 'edit-tool') {
      setSelectedToolId(param || '');
    }
  };

  const handleOpenCheckout = (toolId?: string) => {
    setCheckoutToolId(toolId);
    setCheckoutModalOpen(true);
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-center select-none">
        <div className="bg-primary text-on-primary w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-lg animate-pulse">
          <span className="material-symbols-outlined text-[32px]">precision_manufacturing</span>
        </div>
        <h2 className="text-xl font-bold text-on-surface tracking-tight mb-1">Tool Lending Library</h2>
        <p className="text-xs font-semibold text-secondary mb-6">Verifying secure session & database connection...</p>
        <div className="flex items-center justify-center gap-2 text-primary font-semibold text-xs bg-primary-container/20 px-4 py-2 rounded-full border border-primary/20">
          <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
          <span>Loading secure workspace...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    if (authView === 'landing') {
      return (
        <LandingPage
          onLoginClick={() => setAuthView('login')}
          onGetStartedClick={() => setAuthView('login')}
        />
      );
    }
    return (
      <div className="relative">
        <button
          onClick={() => setAuthView('landing')}
          className="fixed top-4 left-4 z-50 px-3.5 py-1.5 rounded-xl bg-surface/90 hover:bg-surface border border-outline-variant text-on-surface text-xs font-semibold shadow-md backdrop-blur-md flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Back to Landing Page</span>
        </button>
        <LoginPage
          onSuccess={() => {
            setCurrentTab('dashboard');
          }}
        />
      </div>
    );
  }

  if (currentTab === 'login') {
    return (
      <LoginPage
        onSuccess={() => {
          setCurrentTab('dashboard');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface font-sans selection:bg-primary-container selection:text-on-primary-container">
      {/* Fixed Header */}
      <Header
        currentTab={currentTab}
        onNavigate={handleNavigate}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      {/* Desktop Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onNavigate={handleNavigate}
        isCollapsed={isSidebarCollapsed}
      />

      {/* Main View Container */}
      <main
        className={`transition-all duration-300 ${
          isSidebarCollapsed ? 'md:pl-20' : 'md:pl-60'
        }`}
      >
        {currentTab === 'dashboard' && (
          <DashboardPage onNavigate={handleNavigate} onOpenCheckout={handleOpenCheckout} />
        )}

        {currentTab === 'tools' && (
          <ToolsPage onNavigate={handleNavigate} onOpenCheckout={handleOpenCheckout} />
        )}

        {currentTab === 'tool-detail' && (
          <ToolDetailPage
            toolId={selectedToolId}
            onNavigate={handleNavigate}
            onOpenCheckout={handleOpenCheckout}
          />
        )}

        {(currentTab === 'add-tool' || currentTab === 'edit-tool') && (
          <AddEditToolPage
            toolId={currentTab === 'edit-tool' ? selectedToolId : undefined}
            onNavigate={handleNavigate}
          />
        )}

        {currentTab === 'active-loans' && (
          <ActiveLoansPage onNavigate={handleNavigate} onOpenCheckout={handleOpenCheckout} />
        )}

        {currentTab === 'loan-history' && <LoanHistoryPage />}

        {currentTab === 'staff' && <StaffManagementPage />}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav currentTab={currentTab} onNavigate={handleNavigate} />

      {/* Global Equipment Checkout Modal */}
      {checkoutModalOpen && (
        <CheckoutModal
          initialToolId={checkoutToolId}
          onClose={() => setCheckoutModalOpen(false)}
          onSuccess={() => {
            // refresh data if on active loans or tools
            if (currentTab === 'tools' || currentTab === 'active-loans') {
              setCurrentTab('active-loans');
            }
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
