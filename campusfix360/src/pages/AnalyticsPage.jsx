import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { Sparkles, MapPin, ArrowUpRight, FilterX } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import CampusHeatmapSVG from '../components/CampusHeatmapSVG';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { SkeletonList } from '../components/SkeletonLoader';

const DONUT_COLORS = ['#8B5CF6', '#EC4899', '#A855F7', '#C084FC', '#6366F1', '#F472B6'];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [complaints, setComplaints] = useState([]);
  const [adminAnalytics, setAdminAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const heatmapData = await api.getHeatmap();
      setComplaints(heatmapData.complaints || []);
      if (user?.role === 'admin') {
        const ana = await api.getAdminAnalytics();
        setAdminAnalytics(ana);
      }
    } catch {
      // handled gracefully with empty states
    } finally {
      if (!silent) setLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    fetchData();
    const id = setInterval(() => fetchData(true), 15000);
    return () => clearInterval(id);
  }, [fetchData]);

  const categoryData = useMemo(() => {
    if (adminAnalytics?.byCategory) return adminAnalytics.byCategory;
    const map = {};
    for (const c of complaints) {
      map[c.category] = (map[c.category] || 0) + 1;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [adminAnalytics, complaints]);

  const timelineData = useMemo(() => {
    if (adminAnalytics?.overTime) return adminAnalytics.overTime;
    const map = {};
    for (const c of complaints) {
      const day = (c.createdAt || '').slice(0, 10);
      if (day) map[day] = (map[day] || 0) + 1;
    }
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, count]) => ({ day, complaints: count }));
  }, [adminAnalytics, complaints]);

  const locationBarData = useMemo(() => {
    if (adminAnalytics?.byLocation) return adminAnalytics.byLocation;
    const map = {};
    for (const c of complaints) {
      if (!map[c.location]) map[c.location] = { location: c.location, Resolved: 0, Pending: 0 };
      if (c.status === 'Resolved') map[c.location].Resolved += 1;
      else map[c.location].Pending += 1;
    }
    return Object.values(map);
  }, [adminAnalytics, complaints]);

  const topHotspots = useMemo(() => {
    if (adminAnalytics?.topHotspots) return adminAnalytics.topHotspots;
    return [...locationBarData]
      .filter((l) => l.Pending > 0)
      .sort((a, b) => b.Pending - a.Pending)
      .slice(0, 5)
      .map((l) => ({ location: l.location, openCount: l.Pending }));
  }, [adminAnalytics, locationBarData]);

  const insights = useMemo(() => {
    if (complaints.length === 0) {
      return ['No complaints logged yet. All campus zones are clear!'];
    }
    const hotspot = topHotspots[0];
    const topCat = [...categoryData].sort((a, b) => b.value - a.value)[0];
    const urgentOpen = complaints.filter(
      (c) => (c.priority === 'High' || c.priority === 'Critical') && c.status !== 'Resolved'
    ).length;
    return [
      hotspot
        ? `${hotspot.location} is currently the #1 hotspot with ${hotspot.openCount} unresolved issues.`
        : 'All campus zones are operating normally.',
      topCat ? `${topCat.name} accounts for the largest share (${topCat.value} ${topCat.value === 1 ? 'report' : 'reports'}).` : '',
      `${urgentOpen} urgent safety/utility tickets are currently open.`,
    ].filter(Boolean);
  }, [complaints, topHotspots, categoryData]);

  const filteredComplaints = useMemo(() => {
    if (selectedLocation === 'All') return complaints.slice(0, 8);
    return complaints.filter((c) => c.location === selectedLocation);
  }, [complaints, selectedLocation]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Campus Analytics &amp; Problem Heatmap
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Interactive spatial hotspot visualization backed by live MongoDB aggregations.
        </p>
      </div>

      {/* Heatmap + Auto Insights */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CampusHeatmapSVG
            complaints={complaints}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
          />
        </div>

        <div className="space-y-5">
          <div className="glass-card rounded-2xl p-5 border border-purple-400/35">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300 mb-3">
              <Sparkles className="w-4 h-4 text-fuchsia-400" />
              Operational Insights
            </div>
            <ul className="space-y-2.5 text-sm text-slate-200">
              {insights.map((line, i) => (
                <li
                  key={i}
                  className="p-3 rounded-xl bg-[#0D0B16] border border-purple-500/20 text-xs leading-relaxed"
                >
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-3">
              Top 5 Unresolved Hotspots
            </h3>
            {topHotspots.length === 0 ? (
              <p className="text-xs text-slate-400">No unresolved hotspots right now.</p>
            ) : (
              <div className="space-y-2.5">
                {topHotspots.map((h) => (
                  <button
                    key={h.location}
                    onClick={() =>
                      setSelectedLocation(
                        selectedLocation === h.location ? 'All' : h.location
                      )
                    }
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs transition ${
                      selectedLocation === h.location
                        ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-white'
                        : 'bg-white/5 border-purple-500/15 text-slate-300 hover:border-purple-400/35'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-fuchsia-400" />
                      {h.location}
                    </span>
                    <span className="font-bold text-fuchsia-300">
                      {h.openCount} open
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filtered Area Complaints */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-white">
            {selectedLocation === 'All'
              ? 'Recent Campus Complaints'
              : `Complaints in ${selectedLocation} (${filteredComplaints.length})`}
          </h3>
          {selectedLocation !== 'All' && (
            <button
              onClick={() => setSelectedLocation('All')}
              className="text-xs text-purple-300 hover:text-white inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/15 border border-purple-400/30"
            >
              <FilterX className="w-3.5 h-3.5" />
              Clear area filter
            </button>
          )}
        </div>

        {loading ? (
          <SkeletonList count={2} />
        ) : filteredComplaints.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No complaints recorded for this area yet.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {filteredComplaints.map((c) => {
              const isUrgent = c.priority === 'High' || c.priority === 'Critical';
              const count = c.supportCount || 1;
              return (
                <Link
                  key={c.complaintId}
                  to={`/track?id=${c.complaintId}`}
                  className="p-3.5 rounded-xl bg-[#0D0B16] hover:bg-purple-500/10 border border-purple-500/20 transition flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-[11px] font-mono text-purple-300">
                        {c.complaintId}
                      </span>
                      <StatusBadge status={c.status} />
                      <PriorityBadge priority={c.priority} isUrgent={isUrgent} />
                    </div>
                    <p className="text-sm font-semibold text-white truncate">
                      {c.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {c.location} • {count} {count === 1 ? 'student' : 'students'}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-purple-400 shrink-0 mt-1" />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Recharts Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">Complaints by Category</h3>
          {categoryData.length === 0 ? (
            <p className="text-xs text-slate-400 py-16 text-center">No data yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={4}
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={index} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#12101E',
                      borderColor: 'rgba(139,92,246,0.4)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">Complaint Trend</h3>
          {timelineData.length === 0 ? (
            <p className="text-xs text-slate-400 py-16 text-center">No data yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData}>
                  <defs>
                    <linearGradient id="purpleArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A855F7" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#A855F7" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.12)" />
                  <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#12101E',
                      borderColor: 'rgba(139,92,246,0.4)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="complaints"
                    stroke="#C084FC"
                    strokeWidth={2.5}
                    fill="url(#purpleArea)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">
            Resolved vs Pending by Location
          </h3>
          {locationBarData.length === 0 ? (
            <p className="text-xs text-slate-400 py-16 text-center">No data yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={locationBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.12)" />
                  <XAxis dataKey="location" stroke="#94A3B8" fontSize={10} interval={0} angle={-25} textAnchor="end" height={52} />
                  <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#12101E',
                      borderColor: 'rgba(139,92,246,0.4)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Resolved" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Pending" fill="#EC4899" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
