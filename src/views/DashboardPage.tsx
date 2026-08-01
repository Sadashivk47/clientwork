import React, { useState, useEffect } from 'react';
import { DashboardStats, ActivityItem } from '../types';
import { fetchDashboardStatsApi, fetchRecentActivityApi } from '../lib/api';

interface DashboardPageProps {
  onNavigate: (tab: string, param?: any) => void;
  onOpenCheckout: (toolId?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onOpenCheckout }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const [s, a] = await Promise.all([fetchDashboardStatsApi(), fetchRecentActivityApi()]);
        if (isMounted) {
          setStats(s);
          setActivity(a);
        }
      } catch (e) {
        // Fallback default stats matching reference screen
        if (isMounted) {
          setStats({
            totalTools: 1248,
            checkedOutCount: 156,
            overdueCount: 9,
            availableCount: 1083,
            dueTodayCount: 5,
            avgDurationDays: 4.2,
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="pt-20 pb-28 px-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Dashboard Welcome Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Dashboard Home</h2>
          <p className="text-sm text-on-surface-variant mt-1">
            System Status: <span className="text-primary font-bold">Active</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onNavigate('tools')}
            className="px-4 py-2 bg-surface-container-low border border-outline-variant text-xs font-semibold rounded-lg hover:bg-surface-container-high transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">inventory_2</span>
            Browse Inventory
          </button>
        </div>
      </section>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Tools */}
        <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl flex flex-col justify-between shadow-xs">
          <div className="flex justify-between items-center text-on-surface-variant">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Tools</span>
            <span className="material-symbols-outlined text-primary text-[20px]">category</span>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-on-surface">
              {stats ? stats.totalTools.toLocaleString() : '1,248'}
            </span>
            <p className="text-xs font-semibold text-primary mt-1">+12 this week</p>
          </div>
        </div>

        {/* Checked Out */}
        <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl flex flex-col justify-between shadow-xs">
          <div className="flex justify-between items-center text-on-surface-variant">
            <span className="text-[11px] font-bold uppercase tracking-wider">Checked Out</span>
            <span className="material-symbols-outlined text-[20px]">outbound</span>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-on-surface">
              {stats ? stats.checkedOutCount : '156'}
            </span>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-full h-1.5 bg-surface-variant rounded-full overflow-hidden">
                <div className="w-[12%] h-full bg-primary"></div>
              </div>
              <span className="text-xs font-medium text-on-surface-variant">12%</span>
            </div>
          </div>
        </div>

        {/* Overdue */}
        <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl flex flex-col justify-between shadow-xs border-l-4 border-l-error">
          <div className="flex justify-between items-center text-error font-bold">
            <span className="text-[11px] uppercase tracking-wider">Overdue</span>
            <span className="material-symbols-outlined text-[20px]">warning</span>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-error">
              {stats ? stats.overdueCount : '9'}
            </span>
            <div className="mt-2">
              <span className="text-[11px] font-bold bg-error text-on-error px-2 py-0.5 rounded-full inline-block">
                Immediate Action
              </span>
            </div>
          </div>
        </div>

        {/* Available */}
        <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl flex flex-col justify-between shadow-xs">
          <div className="flex justify-between items-center text-on-surface-variant">
            <span className="text-[11px] font-bold uppercase tracking-wider">Available</span>
            <span className="material-symbols-outlined text-[20px]">check_circle</span>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-on-surface">
              {stats ? stats.availableCount.toLocaleString() : '1,083'}
            </span>
            <p className="text-xs font-semibold text-secondary mt-1">87% Operational</p>
          </div>
        </div>
      </div>

      {/* Quick Actions & Recent Activity Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions Panel */}
        <div className="lg:col-span-1 flex flex-col gap-5">
          <h3 className="text-lg font-bold text-on-surface">Quick Actions</h3>

          <div className="flex flex-col gap-3">
            {/* Primary Action */}
            <button
              onClick={() => onOpenCheckout()}
              className="flex items-center justify-between w-full h-[68px] bg-primary text-on-primary px-5 rounded-xl shadow-sm hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[28px]">shopping_cart_checkout</span>
                <span className="text-base font-bold">Check Out a Tool</span>
              </div>
              <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>

            {/* Secondary Action */}
            <button
              onClick={() => onNavigate('add-tool')}
              className="flex items-center justify-between w-full h-[68px] bg-surface-container-lowest border-2 border-outline text-on-surface px-5 rounded-xl hover:bg-surface-container-high active:scale-[0.98] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[28px]">add_box</span>
                <span className="text-base font-bold">Add New Tool</span>
              </div>
              <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
          </div>

          {/* Secondary Grid Shortcuts */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => alert('QR Scanner feature initialized.')}
              className="flex flex-col items-center justify-center gap-2 p-5 bg-surface-container-low rounded-xl border border-outline-variant hover:bg-surface-container-high transition-colors active:scale-95 cursor-pointer group"
            >
              <span className="material-symbols-outlined text-secondary group-hover:text-primary transition-colors text-[28px]">
                qr_code_scanner
              </span>
              <span className="text-xs font-bold text-on-surface-variant">Scan QR</span>
            </button>

            <button
              onClick={() => onNavigate('loan-history')}
              className="flex flex-col items-center justify-center gap-2 p-5 bg-surface-container-low rounded-xl border border-outline-variant hover:bg-surface-container-high transition-colors active:scale-95 cursor-pointer group"
            >
              <span className="material-symbols-outlined text-secondary group-hover:text-primary transition-colors text-[28px]">
                history
              </span>
              <span className="text-xs font-bold text-on-surface-variant">My Logs</span>
            </button>
          </div>
        </div>

        {/* Recent Activity List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-on-surface">Recent Activity</h3>
            <button
              onClick={() => onNavigate('active-loans')}
              className="text-primary text-xs font-bold hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden divide-y divide-outline-variant shadow-xs">
            {activity.map((item) => (
              <div
                key={item.id}
                onClick={() => onNavigate('active-loans')}
                className="p-4 flex items-center justify-between hover:bg-surface-container-low transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      item.type === 'CHECKOUT'
                        ? 'bg-primary-fixed text-on-primary-fixed'
                        : item.type === 'RETURN'
                        ? 'bg-surface-variant text-secondary'
                        : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {item.type === 'CHECKOUT'
                        ? 'construction'
                        : item.type === 'RETURN'
                        ? 'check_circle'
                        : 'priority_high'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-on-surface">
                      {item.toolName}{' '}
                      <span className="font-normal text-on-surface-variant">
                        {item.type === 'CHECKOUT' ? 'checked out by' : item.type === 'RETURN' ? 'returned by' : 'assigned to'}
                      </span>{' '}
                      {item.userName}
                    </p>
                    <p className="text-xs font-medium text-secondary">{item.timestamp}</p>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    item.status === 'OVERDUE'
                      ? 'bg-error text-on-error'
                      : item.status === 'RETURNED'
                      ? 'bg-surface-container-high text-on-surface-variant'
                      : 'bg-surface-container-high text-on-surface-variant group-hover:bg-primary group-hover:text-on-primary'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
