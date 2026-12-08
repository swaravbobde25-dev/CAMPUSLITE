import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useToast } from '../components/ToastProvider';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'admin' ? 'admin' : 'student';

  const [role, setRole] = useState(initialRole);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, loginDemo, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('role') === 'admin') {
      setRole('admin');
      setMode('login');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid campus email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (role === 'student' && mode === 'signup') {
        if (!name.trim()) {
          setError('Please enter your full name.');
          setSubmitting(false);
          return;
        }
        if (!rollNo.trim()) {
          setError('Please enter your roll number (e.g. CS2024-042).');
          setSubmitting(false);
          return;
        }
        const u = await register({ name, email, rollNo, password });
        showToast(`Welcome to CampusFix 360, ${u.name}!`, 'success');
        navigate('/student');
        return;
      }

      const u = await login(email, password);
      if (role === 'admin' && u.role !== 'admin') {
        setError('This account is not an admin account.');
        setSubmitting(false);
        return;
      }
      showToast(`Signed in as ${u.name}`, 'success');
      navigate(u.role === 'admin' ? '/admin' : '/student');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute top-1/4 left-1/4 w-[420px] h-[420px] rounded-full bg-purple-600/20 blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[380px] h-[380px] rounded-full bg-fuchsia-600/15 blur-[140px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-xl gradient-btn flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">
              CampusFix <span className="text-purple-400">360</span>
            </span>
          </Link>
          <p className="text-sm text-slate-400">
            Sign in to report issues or manage campus operations
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 sm:p-7 border border-purple-500/30 shadow-neon">
          {/* Role Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#0D0B16] border border-purple-500/20 mb-5">
            <button
              type="button"
              onClick={() => {
                setRole('student');
                setError('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition ${
                role === 'student'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Student
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('admin');
                setMode('login');
                setError('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition ${
                role === 'admin'
                  ? 'bg-fuchsia-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Staff
            </button>
          </div>

          {role === 'student' && (
            <div className="flex items-center justify-center gap-4 text-xs mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`pb-1 border-b-2 font-semibold transition ${
                  mode === 'login'
                    ? 'border-purple-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Student Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`pb-1 border-b-2 font-semibold transition ${
                  mode === 'signup'
                    ? 'border-purple-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl bg-rose-500/15 border border-rose-400/40 px-3.5 py-2.5 text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {role === 'student' && mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="input-dark"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="e.g. CS2024-042"
                    className="input-dark"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Campus Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  role === 'admin' ? 'admin@campus.edu' : 'student@campus.edu'
                }
                className="input-dark"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-dark"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full gradient-btn rounded-xl py-2.5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : role === 'admin'
                ? 'Sign In as Admin'
                : mode === 'signup'
                ? 'Create Student Account'
                : 'Sign In as Student'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-purple-500/20 space-y-2.5">
            <p className="text-[11px] uppercase tracking-wider text-center text-slate-400 font-semibold">
              One-Click Hackathon Demo
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={async () => {
                  const u = await loginDemo('student');
                  showToast(`Logged in as Demo Student (${u.name})`, 'success');
                  navigate('/student');
                }}
                className="px-3 py-2.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/35 text-xs font-semibold text-purple-200 transition"
              >
                Login as Demo Student
              </button>
              <button
                type="button"
                onClick={async () => {
                  const u = await loginDemo('admin');
                  showToast(`Logged in as Demo Admin (${u.name})`, 'success');
                  navigate('/admin');
                }}
                className="px-3 py-2.5 rounded-xl bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-400/35 text-xs font-semibold text-fuchsia-200 transition"
              >
                Login as Demo Admin
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
