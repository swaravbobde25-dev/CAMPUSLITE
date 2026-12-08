import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Search,
  ShieldCheck,
  Map,
  Trophy,
  Bell,
  LogOut,
  Menu,
  X,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../lib/auth';

export default function AppShell({ children }) {
  const { user, notifications, markNotificationRead, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    ...(user?.role === 'admin'
      ? [
          { to: '/admin', label: 'Admin Console', icon: ShieldCheck },
          { to: '/analytics', label: 'Heatmap & Analytics', icon: Map },
        ]
      : [
          { to: '/student', label: 'My Dashboard', icon: LayoutDashboard },
          { to: '/submit', label: 'Report Problem', icon: PlusCircle },
          { to: '/analytics', label: 'Campus Heatmap', icon: Map },
        ]),
    { to: '/track', label: 'Track Complaint', icon: Search },
    { to: '/leaderboard', label: 'Campus Heroes', icon: Trophy },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-purple-600/15 blur-[130px]" />
        <div className="absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full bg-fuchsia-600/10 blur-[130px]" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:sticky lg:top-0 lg:h-screen border-r border-purple-500/20 bg-[#0D0B16]/90 backdrop-blur-xl z-20 shrink-0">
        <div className="p-5 border-b border-purple-500/15">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl gradient-btn flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white">
                CampusFix <span className="text-purple-400">360</span>
              </span>
              <p className="text-[11px] text-slate-400">Smart Problem Solver</p>
            </div>
          </NavLink>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-purple-500/20 text-purple-200 border border-purple-400/40 shadow-[0_0_16px_rgba(139,92,246,0.25)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-purple-500/15 space-y-3">
          {user ? (
            <div className="glass-card rounded-xl p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-500/25 border border-purple-400/35 flex items-center justify-center text-sm font-bold text-purple-200 shrink-0">
                {user.name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <p className="text-[11px] text-purple-300 uppercase tracking-wider">
                  {user.role === 'admin' ? 'Admin Staff' : user.rollNo}
                </p>
              </div>
            </div>
          ) : (
            <NavLink
              to="/auth"
              className="w-full gradient-btn rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              Sign In
            </NavLink>
          )}

          {user && (
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/25 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              className="relative w-72 max-w-[85vw] bg-[#0D0B16] border-r border-purple-500/25 flex flex-col z-10"
            >
              <div className="p-4 flex items-center justify-between border-b border-purple-500/15">
                <span className="font-bold text-white">
                  CampusFix <span className="text-purple-400">360</span>
                </span>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="text-slate-400 hover:text-white"
                  aria-label="Close navigation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-4 space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                          isActive
                            ? 'bg-purple-500/20 text-purple-200 border border-purple-400/40'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </nav>
              {user && (
                <div className="p-4 border-t border-purple-500/15">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-500/25"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 z-10">
        <header className="h-16 border-b border-purple-500/15 bg-[#0A0A0F]/80 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 border border-purple-500/20 text-slate-300 hover:text-white"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Campus Operations</span>
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            {user && (
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2.5 rounded-xl bg-white/5 hover:bg-purple-500/15 border border-purple-500/25 text-slate-200 transition"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-fuchsia-500 text-[10px] font-bold flex items-center justify-center text-white shadow">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            {!user && (
              <NavLink
                to="/auth"
                className="gradient-btn rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
              >
                Login
              </NavLink>
            )}

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  className="absolute right-0 top-12 w-80 sm:w-96 glass-card rounded-2xl p-4 border border-purple-500/35 shadow-neon-strong z-50"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-white">Notifications</h4>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n._id}
                          onClick={() => {
                            if (!n.read) markNotificationRead(n._id);
                            setNotifOpen(false);
                            navigate(`/track?id=${n.complaintId}`);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border transition ${
                            n.read
                              ? 'bg-white/5 border-purple-500/10 opacity-75'
                              : 'bg-purple-500/15 border-purple-400/35'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono text-purple-300">
                              {n.complaintId}
                            </span>
                            {!n.read && (
                              <span className="w-2 h-2 rounded-full bg-fuchsia-400" />
                            )}
                          </div>
                          <p className="text-xs text-slate-200 mt-0.5">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
