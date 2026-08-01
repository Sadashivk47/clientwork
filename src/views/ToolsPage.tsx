import React, { useState, useEffect } from 'react';
import { Tool } from '../types';
import { fetchToolsApi } from '../lib/api';
import { EmptyState } from '../components/shared/EmptyState';
import { LoadingSkeleton } from '../components/shared/LoadingSkeleton';
import { StatusBadge } from '../components/shared/StatusBadge';

interface ToolsPageProps {
  onNavigate: (tab: string, param?: any) => void;
  onOpenCheckout: (toolId: string) => void;
}

export const ToolsPage: React.FC<ToolsPageProps> = ({ onNavigate, onOpenCheckout }) => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  useEffect(() => {
    let isMounted = true;
    async function loadTools() {
      setLoading(true);
      try {
        const data = await fetchToolsApi({
          search: searchTerm,
          category: selectedCategory !== 'ALL' ? selectedCategory : undefined,
          status: selectedStatus !== 'ALL' ? selectedStatus : undefined,
        });
        if (isMounted) setTools(data);
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadTools();
    return () => {
      isMounted = false;
    };
  }, [searchTerm, selectedCategory, selectedStatus]);

  if (loading && tools.length === 0) {
    return (
      <div className="pt-20 pb-28 px-6 max-w-7xl mx-auto">
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="pt-20 pb-32 px-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Search and Filter Section */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          {/* Search Bar */}
          <div className="relative w-full md:flex-1">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by tool name, SKU, or category..."
              className="w-full h-11 pl-12 pr-4 bg-surface-container-lowest border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-sm outline-none shadow-xs"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 w-full md:w-auto">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-9 px-3 bg-surface-container-high text-on-surface-variant border border-outline-variant rounded-full text-xs font-semibold cursor-pointer outline-none"
            >
              <option value="ALL">All Categories</option>
              <option value="Power Tools">Power Tools</option>
              <option value="Measuring">Measuring</option>
              <option value="Cutting Tools">Cutting Tools</option>
              <option value="Hand Tools">Hand Tools</option>
              <option value="Generators">Generators</option>
              <option value="Cleaning">Cleaning</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="h-9 px-3 bg-surface-container-high text-on-surface-variant border border-outline-variant rounded-full text-xs font-semibold cursor-pointer outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="CHECKED_OUT">Checked Out / In Use</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>

            <button
              onClick={() => onNavigate('add-tool')}
              className="hidden md:flex items-center gap-1.5 px-4 h-9 bg-primary text-on-primary rounded-full text-xs font-bold hover:bg-primary-container transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Add Tool
            </button>
          </div>
        </div>
      </section>

      {/* Inventory Grid */}
      {tools.length === 0 ? (
        <EmptyState
          title="No tools match your search"
          description="Try adjusting your category or status filter, or clear your search term."
          actionText="Add New Tool"
          onAction={() => onNavigate('add-tool')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tools.map((tool) => (
            <div
              key={tool.id}
              onClick={() => onNavigate('tool-detail', tool.id)}
              className="group bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-xs hover:border-primary hover:shadow-md transition-all duration-300 cursor-pointer active:scale-[0.99] flex flex-col justify-between"
            >
              <div>
                {/* Thumbnail Image Container */}
                <div className="aspect-square relative overflow-hidden bg-surface-container flex items-center justify-center">
                  <img
                    src={tool.imageUrl}
                    alt={tool.name}
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80';
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3">
                    <StatusBadge
                      type={tool.status === 'CHECKED_OUT' ? 'CHECKED_OUT' : tool.status}
                      customLabel={tool.status === 'CHECKED_OUT' ? 'In Use' : undefined}
                    />
                  </div>
                </div>

                {/* Info Content */}
                <div className="p-4 space-y-2">
                  <div>
                    <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">
                      {tool.category}
                    </span>
                    <h3 className="text-base font-bold text-on-surface line-clamp-1">{tool.name}</h3>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-medium">
                      <span className="material-symbols-outlined text-[16px]">qr_code</span>
                      <span>ID: {tool.sku || tool.id.slice(0, 8)}</span>
                    </div>
                    <StatusBadge type={tool.condition} />
                  </div>
                </div>
              </div>

              {/* Action bar at bottom of card */}
              <div className="p-3 bg-surface-container-low border-t border-surface-variant flex justify-between items-center text-xs">
                <span className="text-on-surface-variant font-medium">
                  Avail: <strong className="text-on-surface">{tool.quantityAvailable}</strong> / {tool.quantityTotal}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (tool.quantityAvailable > 0) {
                      onOpenCheckout(tool.id);
                    } else {
                      alert('This tool is currently checked out / unavailable.');
                    }
                  }}
                  disabled={tool.quantityAvailable <= 0}
                  className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                    tool.quantityAvailable > 0
                      ? 'bg-primary text-on-primary hover:bg-primary-container'
                      : 'bg-surface-container-high text-secondary cursor-not-allowed'
                  }`}
                >
                  {tool.quantityAvailable > 0 ? 'Check Out' : 'In Use'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating Action Button (FAB for Mobile) */}
      <button
        onClick={() => onNavigate('add-tool')}
        className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-on-primary rounded-full shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group cursor-pointer"
        title="Add New Tool"
      >
        <span className="material-symbols-outlined text-3xl group-hover:rotate-90 transition-transform duration-300">
          add
        </span>
      </button>
    </div>
  );
};
