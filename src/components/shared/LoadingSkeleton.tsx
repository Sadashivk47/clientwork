import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Top filter skeleton */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:max-w-md h-11 bg-surface-container-high rounded-lg skeleton-shimmer"></div>
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto">
          <div className="w-24 h-9 rounded-full skeleton-shimmer"></div>
          <div className="w-28 h-9 rounded-full skeleton-shimmer"></div>
          <div className="w-24 h-9 rounded-full skeleton-shimmer"></div>
        </div>
      </div>

      {/* Grid of cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div
            key={i}
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex flex-col gap-4 shadow-sm"
          >
            <div className="aspect-square w-full rounded-lg skeleton-shimmer"></div>
            <div className="space-y-2">
              <div className="w-1/3 h-3 rounded skeleton-shimmer"></div>
              <div className="w-3/4 h-5 rounded skeleton-shimmer"></div>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-surface-variant">
              <div className="w-20 h-4 rounded skeleton-shimmer"></div>
              <div className="w-16 h-5 rounded skeleton-shimmer"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
