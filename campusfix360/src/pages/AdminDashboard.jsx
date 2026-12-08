import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  AlertTriangle,
  Clock,
  Star,
  Search,
  ArrowUpDown,
  Users,
  CheckCircle2,
  X,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { api, resetDemoData } from '../lib/api';
import {
  CATEGORIES,
  LOCATIONS,
  STAFF_OPTIONS,
  STATUS_FLOW,
} from '../lib/constants';
import CountUp from '../components/CountUp';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { SkeletonCard, SkeletonList } from '../components/SkeletonLoader';
import { useToast } from '../components/ToastProvider';

export default function AdminDashboard() {
  const { showToast } = useToast();

  const [complaints, setComplaints] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [sortBy, setSortBy] = useState('priority');

  const [selected, setSelected] = useState(null);
  const [editStatus, setEditStatus] = useState('Assigned');
  const [editStaff, setEditStaff] = useState('Electrician');
  const [editRemark, setEditRemark] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchAdminData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [compData, anaData] = await Promise.all([
        api.getAllComplaints({
          status: statusFilter,
          priority: priorityFilter,
          category: categoryFilter,
          location: locationFilter,
          search,
          sortBy,
        }),
        api.getAdminAnalytics(),
      ]);
      setComplaints(compData.complaints || []);
      setAnalytics(anaData);
    } catch (err) {
      setError(err.message || 'Failed to load admin data.');
      if (!silent) showToast(err.message || 'Failed to load admin data', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [statusFilter, priorityFilter, categoryFilter, locationFilter, search, sortBy, showToast]);

  useEffect(() => {
    fetchAdminData();
    const id = setInterval(() => fetchAdminData(true), 15000);
    return () => clearInterval(id);
  }, [fetchAdminData]);

  const kpis = useMemo(() => {
    const total = complaints.length;
    const unresolved = complaints.filter((c) => c.status !== 'Resolved').length;
    const urgent = complaints.filter(
      (c) => (c.priority === 'High' || c.priority === 'Critical') && c.status !== 'Resolved'
    ).length;
    return {
      total,
      unresolved,
      urgent,
      avgHours: analytics?.avgResolutionHours ?? 0,
      avgRating: analytics?.avgRating ?? 0,
    };
  }, [complaints, analytics]);

  const openManage = (c) => {
    setSelected(c);
    setEditStatus(c.status);
    setEditStaff(c.assignedTo || STAFF_OPTIONS[0].id);
    setEditRemark('');
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api.updateComplaintAdmin(selected._id, {
        status: editStatus,
        assignedTo: editStaff,
        remark: editRemark,
      });
      showToast(
        `Updated ${selected.complaintId} → ${editStatus} (${editStaff})`,
        'success'
      );
      setSelected(null);
      fetchAdminData(true);
    } catch (err) {
      showToast(err.message || 'Failed to update complaint.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-fuchsia-300 mb-1">
            <ShieldCheck className="w-4 h-4" />
            Admin Operations Console
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Campus Complaint Triage
          </h1>
        </div>
        <div className="flex items-center gap-3 self-start">
          <Link
            to="/analytics"
            className="px-4 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-xs font-semibold text-purple-200 transition"
          >
            Open Heatmap &amp; Analytics
          </Link>
          <button
            onClick={() => {
              resetDemoData();
              fetchAdminData();
              showToast('Demo data reset to initial 30 seeded complaints.', 'info');
            }}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-rose-500/15 border border-purple-500/25 hover:border-rose-400/40 text-xs font-semibold text-slate-200 hover:text-rose-200 transition"
          >
            Reset demo data
          </button>
        </div>
      </div>

      {/* KPI Row */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Complaints', val: kpis.total, icon: ShieldCheck, color: 'text-purple-300' },
            { label: 'Unresolved', val: kpis.unresolved, icon: Clock, color: 'text-amber-300' },
            { label: 'Urgent Active', val: kpis.urgent, icon: AlertTriangle, color: 'text-fuchsia-300' },
            { label: 'Avg Resolution', val: kpis.avgHours, dec: 1, suf: 'h', icon: CheckCircle2, color: 'text-emerald-300' },
            { label: 'Avg Rating', val: kpis.avgRating, dec: 1, suf: ' ★', icon: Star, color: 'text-amber-300' },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="glass-card glass-card-hover rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-medium text-slate-400">{k.label}</span>
                  <Icon className={`w-4 h-4 ${k.color}`} />
                </div>
                <div className="text-2xl font-extrabold text-white">
                  <CountUp value={k.val} decimals={k.dec || 0} suffix={k.suf || ''} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, title, location..."
            className="input-dark pl-10"
          />
        </div>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-dark">
          <option value="All" className="bg-[#12101E]">All Statuses</option>
          {STATUS_FLOW.map((s) => (
            <option key={s} value={s} className="bg-[#12101E]">{s}</option>
          ))}
        </select>

        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="input-dark">
          <option value="All" className="bg-[#12101E]">All Priorities</option>
          {['Critical', 'High', 'Medium', 'Low'].map((p) => (
            <option key={p} value={p} className="bg-[#12101E]">{p}</option>
          ))}
        </select>

        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-dark">
          <option value="All" className="bg-[#12101E]">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-[#12101E]">{c}</option>
          ))}
        </select>

        <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className="input-dark">
          <option value="All" className="bg-[#12101E]">All Locations</option>
          {LOCATIONS.map((l) => (
            <option key={l} value={l} className="bg-[#12101E]">{l}</option>
          ))}
        </select>
      </div>

      {/* Sort bar */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Showing {complaints.length} complaints</span>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-3.5 h-3.5 text-purple-400" />
          <span>Sort by:</span>
          {[
            { id: 'priority', label: 'Smart Priority' },
            { id: 'students', label: 'Students Affected' },
            { id: 'newest', label: 'Newest' },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setSortBy(s.id)}
              className={`px-2.5 py-1 rounded-lg border transition ${
                sortBy === s.id
                  ? 'bg-purple-500/25 text-purple-200 border-purple-400/50'
                  : 'bg-white/5 text-slate-400 border-purple-500/15 hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table / Empty / Error */}
      {loading ? (
        <SkeletonList count={4} />
      ) : error ? (
        <div className="glass-card rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-rose-300">{error}</p>
          <button
            onClick={() => fetchAdminData()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/20 border border-purple-400/40 text-xs font-semibold text-purple-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : complaints.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center space-y-2">
          <p className="text-slate-200 font-semibold">No complaints found.</p>
          <p className="text-xs text-slate-400">
            When students submit campus issues, they will appear here prioritized automatically.
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-purple-500/20 text-[11px] uppercase tracking-wider text-slate-400 bg-[#0D0B16]/80">
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">Issue &amp; Location</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Assigned Staff</th>
                  <th className="py-3.5 px-4">Affected</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10 text-sm">
                {complaints.map((c) => {
                  const isUrgent = c.priority === 'High' || c.priority === 'Critical';
                  return (
                    <tr key={c._id} className="hover:bg-purple-500/10 transition">
                      <td className="py-3.5 px-4 font-mono text-xs text-purple-300 whitespace-nowrap">
                        {c.complaintId}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-semibold text-white truncate">{c.title}</p>
                        <p className="text-xs text-slate-400">
                          {c.location} • {c.category}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <PriorityBadge priority={c.priority} isUrgent={isUrgent} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-indigo-200 whitespace-nowrap">
                        {c.assignedTo || <span className="text-slate-500">Unassigned</span>}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs text-purple-200">
                          <Users className="w-3.5 h-3.5 text-purple-400" />
                          {c.supportCount || 1}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => openManage(c)}
                          className="px-3 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/35 text-xs font-semibold text-purple-200 transition"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manage Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl max-w-lg w-full p-6 border border-purple-400/40 shadow-neon-strong relative"
          >
            <button
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-xs font-mono text-purple-300">
                {selected.complaintId}
              </span>
              <h3 className="text-lg font-bold text-white mt-0.5">{selected.title}</h3>
              <p className="text-xs text-slate-400 mt-1">
                {selected.location} • {selected.category} • Reported by{' '}
                {selected.reportedBy?.name || 'Student'}
              </p>
            </div>

            <form onSubmit={handleSaveUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Assign Maintenance Staff
                </label>
                <select
                  value={editStaff}
                  onChange={(e) => setEditStaff(e.target.value)}
                  className="input-dark"
                >
                  {STAFF_OPTIONS.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#12101E]">
                      {s.label} ({s.lead})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Update Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="input-dark"
                >
                  {STATUS_FLOW.map((st) => (
                    <option key={st} value={st} className="bg-[#12101E]">
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Admin Remark (visible on student timeline)
                </label>
                <textarea
                  rows={3}
                  value={editRemark}
                  onChange={(e) => setEditRemark(e.target.value)}
                  placeholder="e.g. Dispatched electrician with replacement MCB; ETA 45 mins."
                  className="input-dark resize-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <Link
                  to={`/track?id=${selected.complaintId}`}
                  className="text-xs text-purple-300 hover:text-purple-200 inline-flex items-center gap-1"
                >
                  View Timeline
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className="gradient-btn rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save & Notify Student'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
