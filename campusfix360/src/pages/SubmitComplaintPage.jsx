import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Zap,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { api } from '../lib/api';
import { CATEGORIES, DEPARTMENTS, LOCATIONS } from '../lib/constants';
import { analyzePriority } from '../lib/priority';
import { useToast } from '../components/ToastProvider';
import { PriorityBadge } from '../components/Badges';
import DuplicateModal from '../components/DuplicateModal';

export default function SubmitComplaintPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electrical');
  const [department, setDepartment] = useState('Campus Operations');
  const [location, setLocation] = useState('Library');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [duplicateMatch, setDuplicateMatch] = useState(null);
  const [submittedComplaint, setSubmittedComplaint] = useState(null);

  const livePriority = useMemo(() => {
    return analyzePriority({ title, description, category, supportCount: 1 });
  }, [title, description, category]);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file (PNG, JPG, WebP).', 'warning');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be under 5 MB.', 'warning');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (title.trim().length < 5) {
      next.title = 'Please enter a concise title (at least 5 characters).';
    }
    if (description.trim().length < 12) {
      next.description = 'Please describe the issue (at least 12 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const finalizeSubmit = async () => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('category', category);
      formData.append('department', department);
      formData.append('location', location);
      formData.append('description', description.trim());
      if (imageFile) formData.append('image', imageFile);

      const data = await api.createComplaint(formData);
      setSubmittedComplaint(data.complaint);
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#8B5CF6', '#A855F7', '#EC4899', '#C084FC', '#FFFFFF'],
      });
      showToast(`Complaint ${data.complaint.complaintId} submitted!`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to submit complaint.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const dupRes = await api.checkDuplicates({
        title,
        description,
        category,
        location,
      });
      if (dupRes.matches && dupRes.matches.length > 0) {
        setDuplicateMatch(dupRes.matches[0]);
        setSubmitting(false);
        return;
      }
    } catch {
      // Proceed if duplicate check fails
    }
    await finalizeSubmit();
  };

  const handleSupportExisting = async () => {
    if (!duplicateMatch) return;
    const targetId = duplicateMatch.complaint.complaintId;
    try {
      await api.supportComplaint(targetId);
      setDuplicateMatch(null);
      showToast(`Supported ${targetId} (+1)! Priority boosted.`, 'success');
      navigate(`/track?id=${targetId}`);
    } catch (err) {
      showToast(err.message || 'Could not support complaint.', 'warning');
      setDuplicateMatch(null);
      navigate(`/track?id=${targetId}`);
    }
  };

  if (submittedComplaint) {
    const isUrgent =
      submittedComplaint.priority === 'High' ||
      submittedComplaint.priority === 'Critical';
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto glass-card rounded-3xl p-8 text-center border border-purple-400/40 shadow-neon-strong mt-6"
      >
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-9 h-9 text-emerald-400" />
        </div>
        <p className="text-xs uppercase tracking-widest text-purple-300 font-semibold mb-1">
          Ticket Confirmed
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
          {submittedComplaint.complaintId}
        </h2>
        <p className="text-sm text-slate-300 mb-5">
          Your complaint has been saved to MongoDB and routed to the campus maintenance queue.
        </p>

        <div className="rounded-2xl bg-[#0D0B16] border border-purple-500/25 p-4 mb-6 text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Smart Priority Assigned</span>
            <PriorityBadge priority={submittedComplaint.priority} isUrgent={isUrgent} />
          </div>
          <p className="text-xs text-purple-200">{submittedComplaint.urgentReason}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate(`/track?id=${submittedComplaint.complaintId}`)}
            className="flex-1 gradient-btn rounded-xl py-2.5 px-4 text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
          >
            Track Live Timeline
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigate('/student')}
            className="flex-1 rounded-xl py-2.5 px-4 text-sm font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-purple-500/25 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Report a Campus Problem
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Smart Priority &amp; Duplicate Detection analyze your report in real time.
        </p>
      </div>

      {/* Live Smart Priority Preview */}
      <div className="glass-card rounded-2xl p-4 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/35 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-purple-300" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-purple-300">
              Smart Priority Detector
            </p>
            <p className="text-xs text-slate-300">{livePriority.reason}</p>
          </div>
        </div>
        <PriorityBadge priority={livePriority.priority} isUrgent={livePriority.isUrgent} />
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Problem Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Sparking power socket near 2nd floor reading hall"
            className="input-dark"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-rose-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.title}
            </p>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-dark"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#12101E]">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Campus Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input-dark"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc} className="bg-[#12101E]">
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="input-dark"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept} className="bg-[#12101E]">
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Description *
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened, exact room/wing, and whether it poses a safety risk..."
            className="input-dark resize-none"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.description}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Photo Evidence (Optional, max 5 MB)
          </label>
          {!imagePreview ? (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 cursor-pointer transition ${
                dragActive
                  ? 'border-purple-400 bg-purple-500/15'
                  : 'border-purple-500/25 bg-[#0D0B16]/70 hover:border-purple-400/50'
              }`}
            >
              <Upload className="w-7 h-7 text-purple-400 mb-2" />
              <p className="text-sm font-medium text-slate-200">
                Drag &amp; drop a photo here, or click to browse
              </p>
              <p className="text-xs text-slate-400 mt-1">
                PNG, JPG or WebP up to 5 MB
              </p>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-purple-500/35 bg-[#0D0B16]">
              <img
                src={imagePreview}
                alt="Uploaded preview"
                className="w-full max-h-60 object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview(null);
                }}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/75 text-white hover:bg-rose-500 transition"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="px-4 py-2 text-xs text-purple-200 flex items-center gap-2 border-t border-purple-500/20">
                <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
                Photo attached (ready for upload)
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full gradient-btn rounded-xl py-3 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {submitting ? 'Submitting...' : 'Submit Complaint'}
        </button>
      </form>

      <DuplicateModal
        match={duplicateMatch}
        onSupport={handleSupportExisting}
        onSubmitAnyway={() => {
          setDuplicateMatch(null);
          finalizeSubmit();
        }}
        onClose={() => setDuplicateMatch(null)}
      />
    </div>
  );
}
