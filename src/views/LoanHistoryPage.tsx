import React, { useState, useEffect } from 'react';
import { Loan } from '../types';
import { fetchLoanHistoryApi } from '../lib/api';
import { EmptyState } from '../components/shared/EmptyState';
import { LoadingSkeleton } from '../components/shared/LoadingSkeleton';

export const LoanHistoryPage: React.FC = () => {
  const [history, setHistory] = useState<Loan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showEmptyDemo, setShowEmptyDemo] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    async function loadHistory() {
      setLoading(true);
      try {
        const data = await fetchLoanHistoryApi({ search: searchTerm });
        if (isMounted) setHistory(data);
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadHistory();
    return () => {
      isMounted = false;
    };
  }, [searchTerm]);

  if (loading && history.length === 0) {
    return (
      <div className="pt-20 pb-28 px-6 max-w-5xl mx-auto">
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="pt-20 pb-32 px-6 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">Loan History</h2>
          <p className="text-sm text-secondary mt-1">
            Review all successfully returned equipment and transaction logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group w-full md:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tools or borrowers..."
              className="h-10 pl-9 pr-4 rounded-lg border border-outline-variant bg-surface-container-lowest focus:ring-2 focus:ring-primary w-full transition-all outline-none text-xs"
            />
          </div>

          <button
            onClick={() => setShowEmptyDemo(!showEmptyDemo)}
            className="h-10 px-3 rounded-lg bg-surface-container-high text-on-surface flex items-center gap-1 hover:bg-surface-container-highest text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">filter_list</span>
            <span>{showEmptyDemo ? 'Show Items' : 'Filter'}</span>
          </button>
        </div>
      </section>

      {/* Main Content History List */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-xs">
        {/* Table Header (Desktop) */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-surface-container-low border-b border-outline-variant text-[11px] font-bold text-secondary uppercase tracking-wider">
          <div className="col-span-5">Tool & Asset ID</div>
          <div className="col-span-3">Borrower</div>
          <div className="col-span-2">Checkout</div>
          <div className="col-span-2 text-right">Return</div>
        </div>

        {/* List Items */}
        {showEmptyDemo || history.length === 0 ? (
          <EmptyState
            title="No history recorded yet"
            description="Completed loans will appear here once tools are returned to the inventory."
            actionText="Refresh Logs"
            onAction={() => setShowEmptyDemo(false)}
            iconName="history_toggle_off"
          />
        ) : (
          <div className="divide-y divide-outline-variant text-sm">
            {history.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-4 hover:bg-surface-container-low transition-colors group cursor-pointer"
              >
                <div className="md:col-span-5 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-surface-container overflow-hidden flex-shrink-0 border border-outline-variant">
                    <img
                      src={
                        item.tool?.imageUrl ||
                        'https://lh3.googleusercontent.com/aida-public/AB6AXuAwgZJT_A6nsfYiapy5Y9MVoIYsO-QnzNXYfmWXO0IUmI-Ec9et19_Z2SZyq-tBlEaAwynGFGzqBallefLLN8Ek0uh_fEmOl5Y4OUC80qKVmsFogoI4X5VpfePgBlvKhRzU3OE2UQ3iaWyDnpmIFTrWD8uWLcgs5M9VGD4mN6KO02weE2bQ3mQkofS66ZyFKl0V4_56GqVaBQgLY2JF4pXY89l6I96y7TqLRBVaT8emZPuF1_Dv3EwpUg'
                      }
                      alt={item.tool?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-on-surface">{item.tool?.name || 'Power Drill Pro'}</p>
                    <p className="text-xs text-secondary font-mono">
                      Asset ID: {item.tool?.sku || 'TK-884210'}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-3 flex items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-bold text-[10px]">
                      {item.borrowerName.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <span className="font-semibold text-on-surface">{item.borrowerName}</span>
                  </div>
                </div>

                <div className="md:col-span-2 flex flex-col justify-center">
                  <p className="text-xs font-semibold text-on-surface">{item.checkoutDate}</p>
                  <p className="text-[10px] text-secondary">08:30 AM</p>
                </div>

                <div className="md:col-span-2 flex flex-col justify-center text-right">
                  <div className="flex items-center justify-end gap-1 text-primary">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    <p className="text-xs font-bold">{item.returnDate || 'Oct 14, 2023'}</p>
                  </div>
                  <p className="text-[10px] text-secondary">04:45 PM</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination button */}
      {!showEmptyDemo && history.length > 0 && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => alert('Loaded additional history logs.')}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-outline-variant text-on-surface font-semibold text-xs hover:bg-surface-container-low transition-all cursor-pointer"
          >
            <span>Show 50 more logs</span>
            <span className="material-symbols-outlined text-[18px]">keyboard_arrow_down</span>
          </button>
        </div>
      )}
    </div>
  );
};
