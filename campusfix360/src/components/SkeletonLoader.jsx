import React from 'react';

export function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <div className="h-4 w-1/3 rounded-lg skeleton-shimmer" />
      <div className="h-7 w-1/2 rounded-lg skeleton-shimmer" />
      <div className="h-3 w-2/3 rounded-lg skeleton-shimmer" />
    </div>
  );
}

export function SkeletonList({ count = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="glass-card rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="h-4 w-28 rounded skeleton-shimmer" />
            <div className="h-5 w-20 rounded-full skeleton-shimmer" />
          </div>
          <div className="h-5 w-3/4 rounded skeleton-shimmer" />
          <div className="h-3 w-1/2 rounded skeleton-shimmer" />
        </div>
      ))}
    </div>
  );
}
