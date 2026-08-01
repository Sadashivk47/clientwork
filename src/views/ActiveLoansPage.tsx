import React, { useState, useEffect } from 'react';
import { Loan } from '../types';
import { fetchActiveLoansApi, returnLoanApi } from '../lib/api';
import { StatusBadge } from '../components/shared/StatusBadge';
import { LoadingSkeleton } from '../components/shared/LoadingSkeleton';

interface ActiveLoansPageProps {
  onNavigate: (tab: string, param?: any) => void;
  onOpenCheckout: (toolId?: string) => void;
}

export const ActiveLoansPage: React.FC<ActiveLoansPageProps> = ({ onNavigate, onOpenCheckout }) => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [returningId, setReturningId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function loadActive() {
      setLoading(true);
      try {
        const data = await fetchActiveLoansApi();
        if (isMounted) setLoans(data);
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadActive();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleReturnLoan = async (loanId: string) => {
    setReturningId(loanId);
    try {
      await returnLoanApi(loanId);
      // Remove returned loan from active list or update status
      setLoans((prev) => prev.filter((l) => l.id !== loanId));
      alert('Tool checked in and returned to inventory!');
    } catch (err: any) {
      alert(err.message || 'Failed to return loan.');
    } finally {
      setReturningId(null);
    }
  };

  if (loading && loans.length === 0) {
    return (
      <div className="pt-20 pb-28 px-6 max-w-7xl mx-auto">
        <LoadingSkeleton />
      </div>
    );
  }

  const overdueCount = loans.filter((l) => l.status === 'OVERDUE').length;

  return (
    <div className="pt-20 pb-32 px-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Header & Stats */}
      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">Active Loans</h2>
            <p className="text-sm text-on-surface-variant mt-1">
              Manage ongoing equipment rentals and track overdue items.
            </p>
          </div>
          <div className="hidden md:flex gap-3">
            <button
              onClick={() => onOpenCheckout()}
              className="bg-primary text-on-primary px-4 py-2 rounded-lg text-xs font-bold hover:bg-primary-container transition-all flex items-center gap-1.5 shadow-sm cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              New Loan
            </button>
          </div>
        </div>

        {/* Bento Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl flex flex-col gap-1 shadow-2xs">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Total Active Loans
            </span>
            <span className="text-3xl font-bold text-on-surface">{loans.length}</span>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl flex flex-col gap-1 shadow-2xs border-l-4 border-l-error">
            <span className="text-[11px] font-bold text-error uppercase tracking-wider">Overdue</span>
            <span className="text-3xl font-bold text-error">{overdueCount}</span>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl flex flex-col gap-1 shadow-2xs">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Due Today
            </span>
            <span className="text-3xl font-bold text-on-surface">5</span>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl flex flex-col gap-1 shadow-2xs">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Avg. Duration
            </span>
            <span className="text-3xl font-bold text-on-surface">4.2d</span>
          </div>
        </div>
      </section>

      {/* Active Loans Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                <th className="px-6 py-3.5">Tool Name</th>
                <th className="px-6 py-3.5">Borrower</th>
                <th className="px-6 py-3.5">Date Issued</th>
                <th className="px-6 py-3.5">Due Date</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-sm">
              {loans.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-secondary">
                    No active loans found. Check out a tool to get started!
                  </td>
                </tr>
              ) : (
                loans.map((loan) => {
                  const isOverdue = loan.status === 'OVERDUE';
                  const isProcessing = returningId === loan.id;

                  return (
                    <tr
                      key={loan.id}
                      className={`hover:bg-surface-container-low transition-colors ${
                        isOverdue ? 'overdue-accent bg-error-container/5' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 bg-surface-variant rounded-lg flex-shrink-0 flex items-center justify-center">
                            <span className="material-symbols-outlined text-secondary">construction</span>
                          </div>
                          <div>
                            <div className="font-bold text-on-surface">{loan.tool?.name || 'Tool'}</div>
                            <div className="text-xs text-on-surface-variant font-mono">
                              SN: {loan.tool?.serialNumber || 'SN-8829-XJ'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 font-semibold text-on-surface">{loan.borrowerName}</td>

                      <td className="px-6 py-4 text-on-surface-variant">{loan.checkoutDate}</td>

                      <td className={`px-6 py-4 font-semibold ${isOverdue ? 'text-error' : 'text-on-surface'}`}>
                        {loan.dueDate}
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge type={loan.status} />
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleReturnLoan(loan.id)}
                          disabled={isProcessing}
                          className="bg-white border border-outline text-on-surface px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-surface-container-high transition-all active:scale-95 inline-flex items-center justify-center min-w-[84px] h-9 cursor-pointer disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <span className="material-symbols-outlined animate-spin text-[16px]">
                              progress_activity
                            </span>
                          ) : (
                            'Return'
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-3 bg-surface-container-low border-t border-outline-variant flex justify-between items-center text-xs text-on-surface-variant">
          <span>Showing {loans.length} active loans</span>
          <div className="flex gap-1">
            <button disabled className="p-1 hover:bg-surface-container-high rounded opacity-50">
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <button className="p-1 hover:bg-surface-container-high rounded">
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
