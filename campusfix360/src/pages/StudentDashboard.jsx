import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  PlusCircle,
  Clock,
  Wrench,
  CheckCircle2,
  FileText,
  MapPin,
  Users,
  ArrowUpRight,
  Star,
  RefreshCw,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { STATUS_FLOW } from '../lib/constants';
import CountUp from '../components/CountUp';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { SkeletonCard, SkeletonList } from '../components/SkeletonLoader';
import { useToast } from '../components/ToastProvider';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchMine = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await api.getMyComplaints();
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err.message || 'Failed to load your complaints.');
      if (!silent) showToast(err.message || 'Failed to load complaints', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchMine();
    const id = setInterval(() => fetchMine(true), 15000);
    return () => clearInterval(id);
  }, [fetchMine]);

  const counts = useMemo(() => {
    const pending = complaints.filter(
      (c) => c.status === 'Submitted' || c.status === 'Assigned'
    ).length;
    const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    return { total: complaints.length, pending, inProgress, resolved };
  }, [complaints]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return complaints;
    if (statusFilter === 'Pending') {
      return complaints.filter(
        (c) => c.status === 'Submitted' || c.status === 'Assigned'
      );
    }
    return complaints.filter((c) => c.status === statusFilter);
  }, [complaints, statusFilter]);

  const kpis = [
    { label: 'My Complaints', value: counts.total, icon: FileText, color: 'text-purple-300', bg: 'bg-purple-500/20 border-purple-400/35' },
    { label: 'Pending', value: counts.pending, icon: Clock, color: 'text-amber-300', bg: 'bg-amber-500/20 border-amber-400/35' },
    { label: 'In Progress', value: counts.inProgress, icon: Wrench, color: 'text-fuchsia-300', bg: 'bg-fuchsia-500/20 border-fuchsia-400/35' },
    { label: 'Resolved', value: counts.resolved, icon: CheckCircle2, color: 'text-emerald-300', bg: 'bg-emerald-500/20 border-emerald-400/35' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Track your reported campus issues, progress milestones, and resolutions.
          </p>
        </div>
        <Link
          to="/submit"
          className="gradient-btn rounded-xl px-4 py-2.5 text-sm font-semibold text-white inline-flex items-center gap-2 self-start"
        >
          <PlusCircle className="w-4 h-4" />
          Report Problem
        </Link>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card glass-card-hover rounded-2xl p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-slate-400">{kpi.label}</span>
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${kpi.bg}`}>
                    <Icon className={`w-4 h-4 ${kpi.color}`} />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white">
                  <CountUp value={kpi.value} />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'In Progress', 'Resolved'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition border ${
                statusFilter === tab
                  ? 'bg-purple-500/25 text-purple-200 border-purple-400/50 shadow-[0_0_12px_rgba(139,92,246,0.25)]'
                  : 'bg-white/5 text-slate-400 border-purple-500/15 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-400">
          Showing {filtered.length} of {complaints.length} complaints
        </span>
      </div>

      {/* List / Error / Empty State */}
      {loading ? (
        <SkeletonList count={3} />
      ) : error ? (
        <div className="glass-card rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-rose-300">{error}</p>
          <button
            onClick={() => fetchMine()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/20 border border-purple-400/40 text-xs font-semibold text-purple-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center space-y-3">
          <p className="text-slate-200 font-semibold">
            {complaints.length === 0
              ? 'You have not reported any campus issues yet.'
              : 'No complaints match this filter.'}
          </p>
          <p className="text-xs text-slate-400">
            Spot a broken light, water leak, or Wi-Fi dead zone? Report it in 30 seconds.
          </p>
          <Link
            to="/submit"
            className="inline-flex items-center gap-2 gradient-btn rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
          >
            <PlusCircle className="w-4 h-4" />
            Report the first problem
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((c, idx) => {
            const stepIndex = Math.max(0, STATUS_FLOW.indexOf(c.status));
            const progressPct = ((stepIndex + 1) / STATUS_FLOW.length) * 100;
            const isUrgent = c.priority === 'High' || c.priority === 'Critical';
            const count = c.supportCount || 1;

            return (
              <motion.div
                key={c._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => navigate(`/track?id=${c.complaintId}`)}
                className="glass-card glass-card-hover rounded-2xl p-5 cursor-pointer group"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-md border border-purple-500/25">
                        {c.complaintId}
                      </span>
                      <StatusBadge status={c.status} />
                      <PriorityBadge priority={c.priority} isUrgent={isUrgent} />
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-purple-200 transition">
                      {c.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3 self-start md:self-center">
                    {c.status === 'Resolved' && !c.rating && (
                      <span className="text-xs font-semibold text-amber-300 bg-amber-500/15 border border-amber-400/35 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5" />
                        Rate Fix
                      </span>
                    )}
                    <span className="text-xs text-purple-300 inline-flex items-center gap-1 font-medium">
                      Track
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                    <span>Progress: {c.status}</span>
                    <span>{Math.round(progressPct)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden border border-purple-500/15">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.6 }}
                      className={`h-full rounded-full ${
                        c.status === 'Resolved'
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                          : 'bg-gradient-to-r from-purple-600 via-fuchsia-500 to-purple-300'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-purple-400" />
                    {c.location}
                  </span>
                  <span>Category: {c.category}</span>
                  <span className="inline-flex items-center gap-1 text-purple-200">
                    <Users className="w-3.5 h-3.5 text-purple-400" />
                    {count} {count === 1 ? 'student' : 'students'}
                  </span>
                  {c.assignedTo && (
                    <span className="text-indigo-300">Assigned: {c.assignedTo}</span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
