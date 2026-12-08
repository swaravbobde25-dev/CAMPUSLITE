import React from 'react';

const STATUS_STYLES = {
  Submitted: 'bg-slate-500/20 text-slate-200 border-slate-400/30',
  Assigned: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/35',
  'In Progress': 'bg-purple-500/25 text-purple-200 border-purple-400/45 shadow-[0_0_12px_rgba(168,85,247,0.3)]',
  Resolved: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
};

const PRIORITY_STYLES = {
  Critical: 'bg-fuchsia-500/25 text-fuchsia-200 border-fuchsia-400/50 shadow-[0_0_14px_rgba(236,72,153,0.35)]',
  High: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
  Medium: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
  Low: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        STATUS_STYLES[status] || STATUS_STYLES.Submitted
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'Resolved'
            ? 'bg-emerald-400'
            : status === 'In Progress'
            ? 'bg-purple-400 animate-pulse'
            : status === 'Assigned'
            ? 'bg-indigo-400'
            : 'bg-slate-400'
        }`}
      />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority, isUrgent }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        PRIORITY_STYLES[priority] || PRIORITY_STYLES.Low
      }`}
    >
      {isUrgent && <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-ping" />}
      {priority}
      {isUrgent && <span className="ml-0.5 text-[10px] uppercase tracking-wider opacity-90">• Urgent</span>}
    </span>
  );
}
