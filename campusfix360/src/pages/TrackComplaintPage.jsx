import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  MapPin,
  Users,
  Clock,
  CheckCircle2,
  Star,
  ThumbsUp,
  UserCheck,
  MessageSquare,
} from 'lucide-react';
import { api, SERVER_ORIGIN } from '../lib/api';
import { useAuth } from '../lib/auth';
import { STATUS_FLOW } from '../lib/constants';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { SkeletonList } from '../components/SkeletonLoader';
import { useToast } from '../components/ToastProvider';

export default function TrackComplaintPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const initialId = searchParams.get('id') || '';
  const [queryId, setQueryId] = useState(initialId);
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState('');

  const [rating, setRating] = useState(5);
  const [hoverStar, setHoverStar] = useState(0);
  const [feedback, setFeedback] = useState('');

  const fetchComplaint = useCallback(async (id, silent = false) => {
    if (!id.trim()) return;
    if (!silent) setLoading(true);
    setNotFound('');
    try {
      const data = await api.getComplaintById(id.trim());
      setComplaint(data.complaint);
    } catch (err) {
      setComplaint(null);
      setNotFound(err.message || `Complaint "${id}" not found.`);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) {
      setQueryId(paramId);
      fetchComplaint(paramId);
    }
  }, [searchParams, fetchComplaint]);

  // Poll every 15s for live timeline updates
  useEffect(() => {
    if (!complaint?.complaintId) return;
    const id = setInterval(() => fetchComplaint(complaint.complaintId, true), 15000);
    return () => clearInterval(id);
  }, [complaint?.complaintId, fetchComplaint]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    setSearchParams({ id: queryId.trim().toUpperCase() });
  };

  const handleSupport = async () => {
    if (!complaint) return;
    try {
      const data = await api.supportComplaint(complaint._id);
      setComplaint(data.complaint);
      showToast(`Supported ${complaint.complaintId} (+1)!`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not support complaint.', 'warning');
    }
  };

  const handleRate = async (e) => {
    e.preventDefault();
    if (!complaint) return;
    try {
      const data = await api.submitFeedback(complaint._id, { rating, feedback });
      setComplaint(data.complaint);
      showToast('Thank you for rating this resolution!', 'success');
      setFeedback('');
    } catch (err) {
      showToast(err.message || 'Failed to submit feedback.', 'error');
    }
  };

  const isUrgent =
    complaint && (complaint.priority === 'High' || complaint.priority === 'Critical');
  const count = complaint?.supportCount || 1;
  const isOwner =
    user &&
    complaint &&
    (complaint.reportedBy?._id === user.id || complaint.reportedBy === user.id);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Track Complaint Status
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Enter your ticket ID (e.g., CF-2026-0001) to view the live timeline and remarks.
        </p>
      </div>

      <form onSubmit={handleSearch} className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            placeholder="Search by Ticket ID (e.g. CF-2026-0001)"
            className="input-dark pl-10 font-mono"
          />
        </div>
        <button
          type="submit"
          className="gradient-btn rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
        >
          Find Ticket
        </button>
      </form>

      {loading ? (
        <SkeletonList count={2} />
      ) : notFound ? (
        <div className="glass-card rounded-2xl p-10 text-center">
          <p className="text-slate-300 font-medium">{notFound}</p>
        </div>
      ) : !complaint ? (
        <div className="glass-card rounded-2xl p-10 text-center">
          <p className="text-slate-300 font-medium">
            Enter a ticket ID above to track its live status.
          </p>
        </div>
      ) : (
        <motion.div
          key={complaint.complaintId}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold text-purple-300 bg-purple-500/20 px-2.5 py-1 rounded-lg border border-purple-400/35">
                  {complaint.complaintId}
                </span>
                <StatusBadge status={complaint.status} />
                <PriorityBadge priority={complaint.priority} isUrgent={isUrgent} />
              </div>

              {user && complaint.status !== 'Resolved' && (
                <button
                  onClick={handleSupport}
                  className="px-3.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-xs font-semibold text-purple-200 inline-flex items-center gap-1.5 transition"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  Me too (+1)
                </button>
              )}
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">{complaint.title}</h2>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                {complaint.description}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-xl bg-[#0D0B16] border border-purple-500/20 p-3">
                <p className="text-[11px] text-slate-400">Location</p>
                <p className="text-xs font-semibold text-white mt-0.5 inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-purple-400" />
                  {complaint.location}
                </p>
              </div>
              <div className="rounded-xl bg-[#0D0B16] border border-purple-500/20 p-3">
                <p className="text-[11px] text-slate-400">Category</p>
                <p className="text-xs font-semibold text-white mt-0.5">
                  {complaint.category}
                </p>
              </div>
              <div className="rounded-xl bg-[#0D0B16] border border-purple-500/20 p-3">
                <p className="text-[11px] text-slate-400">Students Affected</p>
                <p className="text-xs font-semibold text-purple-200 mt-0.5 inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-purple-400" />
                  {count} {count === 1 ? 'student' : 'students'}
                </p>
              </div>
              <div className="rounded-xl bg-[#0D0B16] border border-purple-500/20 p-3">
                <p className="text-[11px] text-slate-400">Assigned Team</p>
                <p className="text-xs font-semibold text-indigo-200 mt-0.5 inline-flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                  {complaint.assignedTo || 'Pending Triage'}
                </p>
              </div>
            </div>

            {complaint.imageUrl && (
              <div className="pt-2">
                <p className="text-xs font-semibold text-slate-400 mb-2">
                  Attached Photo
                </p>
                <img
                  src={`${SERVER_ORIGIN}${complaint.imageUrl}`}
                  alt="Complaint attachment"
                  className="rounded-xl max-h-64 object-cover border border-purple-500/30"
                />
              </div>
            )}
          </div>

          {/* Animated Vertical Timeline */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-5 flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" />
              Live Resolution Timeline
            </h3>

            <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-purple-500/25">
              {STATUS_FLOW.map((step, idx) => {
                const entry = [...(complaint.timeline || [])]
                  .reverse()
                  .find((t) => t.status === step);
                const currentStepIdx = STATUS_FLOW.indexOf(complaint.status);
                const isDone = idx <= currentStepIdx;

                return (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    className="relative"
                  >
                    <span
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center border ${
                        isDone
                          ? 'bg-purple-600 border-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.65)]'
                          : 'bg-[#12101E] border-purple-500/30'
                      }`}
                    >
                      {isDone && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </span>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <span
                        className={`text-sm font-bold ${
                          isDone ? 'text-white' : 'text-slate-500'
                        }`}
                      >
                        {step}
                      </span>
                      {entry && (
                        <span className="text-[11px] text-slate-400">
                          {new Date(entry.at).toLocaleString()}
                        </span>
                      )}
                    </div>

                    {entry ? (
                      <p className="text-xs text-slate-300 mt-1 bg-[#0D0B16]/80 border border-purple-500/15 rounded-xl px-3 py-2">
                        {entry.note}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-500 mt-0.5">
                        Waiting for milestone...
                      </p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Resolution Feedback */}
          {complaint.status === 'Resolved' && (
            <div className="glass-card rounded-2xl p-6 border border-emerald-400/30">
              <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                Resolution Feedback
              </h3>

              {complaint.rating ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-5 h-5 ${
                          s <= complaint.rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-600'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm font-semibold text-white">
                      {complaint.rating} / 5
                    </span>
                  </div>
                  {complaint.feedback && (
                    <p className="text-sm text-slate-300 italic">
                      &ldquo;{complaint.feedback}&rdquo;
                    </p>
                  )}
                </div>
              ) : isOwner ? (
                <form onSubmit={handleRate} className="space-y-4">
                  <p className="text-xs text-slate-400">
                    How satisfied are you with the resolution speed and quality?
                  </p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverStar(star)}
                        onMouseLeave={() => setHoverStar(0)}
                        onClick={() => setRating(star)}
                        className="p-1 transition transform hover:scale-110"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`w-7 h-7 ${
                            star <= (hoverStar || rating)
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs text-slate-300 ml-2">
                      {rating} / 5 stars
                    </span>
                  </div>

                  <textarea
                    rows={2}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Share a quick comment for the maintenance team..."
                    className="input-dark resize-none"
                  />

                  <button
                    type="submit"
                    className="gradient-btn rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Submit Feedback
                  </button>
                </form>
              ) : (
                <p className="text-xs text-slate-400">
                  Awaiting feedback from the reporting student.
                </p>
              )}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
