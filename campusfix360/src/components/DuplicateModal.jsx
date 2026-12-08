import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Users, MapPin, ThumbsUp, ArrowRight, X } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './Badges';

export default function DuplicateModal({ match, onSupport, onSubmitAnyway, onClose }) {
  if (!match) return null;
  const { complaint, sharedKeywords } = match;
  const count = complaint.supportCount || 1;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          className="glass-card rounded-2xl max-w-lg w-full p-6 border border-purple-400/40 shadow-neon-strong relative"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition"
            aria-label="Close duplicate modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-purple-300 font-semibold">
                Duplicate Detection
              </p>
              <h3 className="text-lg font-bold text-white">
                Similar complaint already reported by {count}{' '}
                {count === 1 ? 'student' : 'students'}
              </h3>
            </div>
          </div>

          <div className="rounded-xl bg-[#0E0C18] border border-purple-500/25 p-4 space-y-2.5 mb-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-mono text-purple-300">
                {complaint.complaintId}
              </span>
              <div className="flex items-center gap-2">
                <StatusBadge status={complaint.status} />
                <PriorityBadge
                  priority={complaint.priority}
                  isUrgent={complaint.priority === 'High' || complaint.priority === 'Critical'}
                />
              </div>
            </div>
            <p className="font-semibold text-white">{complaint.title}</p>
            <p className="text-sm text-slate-300 line-clamp-2">{complaint.description}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-purple-400" />
                {complaint.location}
              </span>
              <span className="inline-flex items-center gap-1 text-purple-200 font-medium">
                <Users className="w-3.5 h-3.5 text-purple-400" />
                {count} {count === 1 ? 'student' : 'students'} affected
              </span>
            </div>
            {sharedKeywords?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {sharedKeywords.slice(0, 5).map((kw) => (
                  <span
                    key={kw}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-200 border border-purple-500/25"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            )}
          </div>

          <p className="text-xs text-slate-400 mb-5">
            Supporting an existing report boosts its priority score and notifies the maintenance team faster without creating duplicate tickets.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onSupport}
              className="flex-1 gradient-btn rounded-xl px-4 py-2.5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
            >
              <ThumbsUp className="w-4 h-4" />
              Support existing (+1)
            </button>
            <button
              onClick={onSubmitAnyway}
              className="flex-1 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-purple-500/25 inline-flex items-center justify-center gap-2 transition"
            >
              Submit anyway
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
