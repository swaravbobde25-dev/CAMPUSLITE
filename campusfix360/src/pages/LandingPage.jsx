import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  CopyCheck,
  MapPin,
  Clock,
  Star,
  Camera,
  CheckCircle2,
  Trophy,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import CountUp from '../components/CountUp';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Snap & Report in 30 Seconds',
    desc: 'Pick the campus zone, describe the issue, and attach a photo. Smart Priority & Duplicate Detection run automatically.',
    icon: Camera,
  },
  {
    step: '02',
    title: 'Auto-Triaged & Dispatched',
    desc: 'Urgent safety hazards jump straight to the top of the Admin queue and get assigned to Electrician, Plumber, IT, or Housekeeping.',
    icon: Zap,
  },
  {
    step: '03',
    title: 'Track Live & Rate the Fix',
    desc: 'Watch every milestone on a real-time vertical timeline and rate the resolution to keep campus standards high.',
    icon: CheckCircle2,
  },
];

const FEATURES = [
  {
    title: 'Smart Priority Engine',
    desc: 'Detects electrical hazards, water failures, and high student impact to surface critical tickets immediately.',
    icon: Zap,
  },
  {
    title: 'Duplicate Detection',
    desc: 'Matches open issues by location, category, and keywords so students can +1 existing reports instead of spamming.',
    icon: CopyCheck,
  },
  {
    title: 'Live Campus Heatmap',
    desc: 'Interactive SVG map glowing from deep violet to bright magenta where unresolved complaints cluster.',
    icon: MapPin,
  },
  {
    title: 'Real-Time Timelines',
    desc: 'Transparent step-by-step audit trail from Submitted → Assigned → In Progress → Resolved with admin remarks.',
    icon: Clock,
  },
  {
    title: 'Resolution Feedback Loop',
    desc: '1–5 star ratings and student comments feed directly into maintenance team performance analytics.',
    icon: Star,
  },
  {
    title: 'Campus Heroes Leaderboard',
    desc: 'Recognizes proactive students and top-performing maintenance crews who keep the campus running.',
    icon: Trophy,
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    urgent: 0,
    avgRating: 0,
  });

  useEffect(() => {
    let active = true;
    api
      .getPublicStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch(() => {
        // Keep 0s if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const handleReportCTA = () => {
    if (user?.role === 'student') navigate('/submit');
    else navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 z-0">
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.22, 0.34, 0.22] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-48 left-1/4 w-[620px] h-[620px] rounded-full bg-purple-600/25 blur-[150px]"
        />
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.16, 0.26, 0.16] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-0 right-1/6 w-[520px] h-[520px] rounded-full bg-fuchsia-600/20 blur-[150px]"
        />
      </div>

      {/* Top Nav */}
      <header className="relative z-10 border-b border-purple-500/15 bg-[#0A0A0F]/75 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl gradient-btn flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              CampusFix <span className="text-purple-400">360</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <Link to="/track" className="hover:text-purple-300 transition">
              Track Ticket
            </Link>
            <Link to="/analytics" className="hover:text-purple-300 transition">
              Live Heatmap
            </Link>
            <Link to="/leaderboard" className="hover:text-purple-300 transition">
              Campus Heroes
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/student'}
                className="gradient-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-purple-500/25 transition"
                >
                  Sign In
                </Link>
                <button
                  onClick={handleReportCTA}
                  className="gradient-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white"
                >
                  Report Issue
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/15 border border-purple-400/35 text-xs font-medium text-purple-200 mb-6">
            <span className="w-2 h-2 rounded-full bg-fuchsia-400 animate-pulse" />
            Smart Campus Problem Solver • MongoDB + Express + React
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] mb-6">
            Fix your campus.{' '}
            <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-purple-200 bg-clip-text text-transparent">
              Together.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-9 leading-relaxed">
            Report electrical hazards, water outages, Wi-Fi dead zones, and facility issues in seconds. Powered by smart priority scoring, duplicate detection, and a live campus problem heatmap.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleReportCTA}
              className="w-full sm:w-auto gradient-btn rounded-2xl px-7 py-3.5 text-base font-semibold text-white inline-flex items-center justify-center gap-2.5"
            >
              Report a Problem
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/auth?role=admin')}
              className="w-full sm:w-auto glass-card glass-card-hover rounded-2xl px-7 py-3.5 text-base font-semibold text-purple-200 inline-flex items-center justify-center gap-2.5"
            >
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              Admin Login
            </button>
          </div>
        </motion.div>

        {/* Live Stats Strip from Real DB */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            { label: 'Total Reports Logged', value: stats.total, suffix: '' },
            { label: 'Issues Resolved', value: stats.resolved, suffix: '' },
            { label: 'Active Urgent Alerts', value: stats.urgent, suffix: '' },
            { label: 'Avg Student Rating', value: stats.avgRating, decimals: 1, suffix: ' / 5' },
          ].map((item) => (
            <div
              key={item.label}
              className="glass-card glass-card-hover rounded-2xl p-5 text-center"
            >
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                <CountUp
                  value={item.value}
                  decimals={item.decimals || 0}
                  suffix={item.suffix}
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">{item.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-purple-400 mb-2">
            3-Step Workflow
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-white">
            How CampusFix 360 Works
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="glass-card glass-card-hover rounded-2xl p-6 relative"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-400/35 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-purple-300" />
                  </div>
                  <span className="text-2xl font-extrabold text-purple-500/35">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 pb-24">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-400 mb-2">
            Built For Speed &amp; Clarity
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-white">
            Everything Your Campus Needs
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card glass-card-hover rounded-2xl p-6"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/25 to-fuchsia-500/20 border border-purple-400/30 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-purple-300" />
                </div>
                <h3 className="text-base font-bold text-white mb-1.5">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
