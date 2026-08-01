import React, { useState, useEffect } from 'react';
import { Tool, Loan } from '../types';
import { fetchToolByIdApi, deleteToolApi } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { StatusBadge } from '../components/shared/StatusBadge';
import { LoadingSkeleton } from '../components/shared/LoadingSkeleton';

interface ToolDetailPageProps {
  toolId: string;
  onNavigate: (tab: string, param?: any) => void;
  onOpenCheckout: (toolId: string) => void;
}

export const ToolDetailPage: React.FC<ToolDetailPageProps> = ({ toolId, onNavigate, onOpenCheckout }) => {
  const { isAdmin } = useAuth();
  const [tool, setTool] = useState<Tool | null>(null);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleting, setDeleting] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    async function loadDetail() {
      setLoading(true);
      try {
        const data = await fetchToolByIdApi(toolId);
        if (isMounted) {
          setTool(data);
          setLoans(data.loanHistory || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    if (toolId) loadDetail();
    return () => {
      isMounted = false;
    };
  }, [toolId]);

  const handleDelete = async () => {
    if (!isAdmin) {
      alert('Only ADMIN role can delete tools.');
      return;
    }
    if (confirm('Are you sure you want to delete this tool from inventory?')) {
      setDeleting(true);
      try {
        await deleteToolApi(toolId);
        alert('Tool deleted successfully.');
        onNavigate('tools');
      } catch (err: any) {
        alert(err.message || 'Failed to delete tool.');
      } finally {
        setDeleting(false);
      }
    }
  };

  if (loading || !tool) {
    return (
      <div className="pt-20 pb-28 px-6 max-w-7xl mx-auto">
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="pt-20 pb-32 px-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Back Navigation & Breadcrumb */}
      <nav className="flex items-center gap-2 text-on-surface-variant text-xs">
        <button
          onClick={() => onNavigate('tools')}
          className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer font-semibold"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Inventory</span>
        </button>
        <span className="material-symbols-outlined text-[14px] opacity-40">chevron_right</span>
        <span className="font-semibold text-on-surface line-clamp-1">{tool.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Image & Primary Actions */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="relative aspect-square bg-white rounded-xl border border-surface-variant overflow-hidden group shadow-xs">
            <img
              src={tool.imageUrl}
              alt={tool.name}
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80';
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center px-3 py-1 bg-surface-container-lowest/90 backdrop-blur-md rounded-full border border-outline-variant text-xs font-semibold shadow-xs">
                ID: {tool.sku || tool.id.slice(0, 8)}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                if (tool.quantityAvailable > 0) {
                  onOpenCheckout(tool.id);
                } else {
                  alert('This tool is currently fully checked out.');
                }
              }}
              disabled={tool.quantityAvailable <= 0}
              className={`w-full h-[48px] rounded-lg font-bold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
                tool.quantityAvailable > 0
                  ? 'bg-primary text-on-primary hover:bg-primary-container active:scale-[0.98]'
                  : 'bg-surface-container-high text-secondary cursor-not-allowed'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">shopping_cart_checkout</span>
              <span>{tool.quantityAvailable > 0 ? 'Check Out Tool' : 'Currently Checked Out'}</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onNavigate('edit-tool', tool.id)}
                className="h-[44px] bg-white border border-outline-variant text-on-surface font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors cursor-pointer active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
                <span>Edit Detail</span>
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="h-[44px] bg-white border border-outline-variant text-error font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-error-container hover:text-on-error-container transition-colors cursor-pointer active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-[18px]">delete</span>
                <span>{deleting ? 'Deleting...' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Specifications & Loan History */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Header Info */}
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl font-bold text-on-surface">{tool.name}</h2>
              <StatusBadge
                type={tool.status === 'CHECKED_OUT' ? 'CHECKED_OUT' : tool.status}
                customLabel={tool.status === 'CHECKED_OUT' ? 'In Use' : undefined}
              />
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed max-w-xl">
              {tool.description || 'High-performance equipment calibrated for enterprise industrial work.'}
            </p>
          </div>

          {/* Bento Grid Info Panel */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-white border border-surface-variant rounded-xl flex flex-col gap-1 shadow-2xs">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Category</span>
              <div className="flex items-center gap-1.5 font-bold text-sm text-on-surface">
                <span className="material-symbols-outlined text-primary text-[18px]">category</span>
                <span>{tool.category}</span>
              </div>
            </div>

            <div className="p-4 bg-white border border-surface-variant rounded-xl flex flex-col gap-1 shadow-2xs">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Condition</span>
              <div className="flex items-center gap-1.5 font-bold text-sm text-on-surface">
                <span className="material-symbols-outlined text-tertiary text-[18px]">star</span>
                <span>{tool.condition}</span>
              </div>
            </div>

            <div className="p-4 bg-white border border-surface-variant rounded-xl flex flex-col gap-1 shadow-2xs">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Quantity</span>
              <div className="flex items-center gap-1.5 font-bold text-sm text-on-surface">
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">inventory</span>
                <span>{tool.quantityAvailable} / {tool.quantityTotal} Units</span>
              </div>
            </div>

            <div className="p-4 bg-white border border-surface-variant rounded-xl flex flex-col gap-1 shadow-2xs">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Status</span>
              <div className="flex items-center gap-1.5 font-bold text-sm text-on-surface">
                <span className="material-symbols-outlined text-green-600 text-[18px]">verified</span>
                <span>Certified</span>
              </div>
            </div>
          </div>

          {/* Serial Number & Maintenance Notes */}
          {(tool.serialNumber || tool.notes) && (
            <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant space-y-2 text-xs">
              {tool.serialNumber && (
                <div>
                  <span className="font-bold text-secondary">Serial Number:</span>{' '}
                  <span className="font-mono text-on-surface">{tool.serialNumber}</span>
                </div>
              )}
              {tool.notes && (
                <div>
                  <span className="font-bold text-secondary">Maintenance Notes:</span>{' '}
                  <span className="text-on-surface">{tool.notes}</span>
                </div>
              )}
            </div>
          )}

          {/* Loan History Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2 text-on-surface">
                <span className="material-symbols-outlined text-[20px]">history</span>
                <span>Loan History</span>
              </h3>
              <button
                onClick={() => onNavigate('loan-history')}
                className="text-primary text-xs font-bold hover:underline cursor-pointer"
              >
                View All History
              </button>
            </div>

            <div className="bg-white border border-surface-variant rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-surface-variant text-[11px] text-on-surface-variant font-bold uppercase tracking-wider">
                      <th className="px-4 py-3">Borrower</th>
                      <th className="px-4 py-3">Checkout Date</th>
                      <th className="px-4 py-3">Return Date</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-variant text-xs">
                    {loans.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-secondary">
                          No previous loan records for this tool.
                        </td>
                      </tr>
                    ) : (
                      loans.map((loan) => (
                        <tr key={loan.id} className="hover:bg-surface-container-low transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-bold text-[10px]">
                                {loan.borrowerName.split(' ').map((n) => n[0]).join('')}
                              </div>
                              <span className="font-semibold text-on-surface">{loan.borrowerName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-on-surface-variant">{loan.checkoutDate}</td>
                          <td className="px-4 py-3 text-on-surface-variant">
                            {loan.returnDate || '—'}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge type={loan.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
