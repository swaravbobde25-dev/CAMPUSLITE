import express from 'express';
import { body, validationResult } from 'express-validator';
import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';
import { getNextComplaintId } from '../models/Counter.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { analyzePriority } from '../utils/priority.js';
import { findSimilarOpenComplaints } from '../utils/duplicates.js';

const router = express.Router();

// Check duplicates among OPEN complaints with same location & category
router.post('/check-duplicates', requireAuth, async (req, res) => {
  try {
    const { title = '', description = '', category = '', location = '' } = req.body;
    if (!category || !location) {
      return res.json({ matches: [] });
    }
    const openComplaints = await Complaint.find({
      status: { $ne: 'Resolved' },
      category,
      location,
    })
      .select('complaintId title description category location status priority supportCount')
      .lean();

    const matches = findSimilarOpenComplaints(openComplaints, { title, description });
    return res.json({ matches });
  } catch {
    return res.status(500).json({ error: 'Failed to check duplicates.' });
  }
});

// Create complaint (multipart image upload)
router.post(
  '/',
  requireAuth,
  uploadImage.single('image'),
  [
    body('title').trim().isLength({ min: 5 }).withMessage('Title must be at least 5 characters.'),
    body('category')
      .isIn(['Electrical', 'Water', 'Wi-Fi', 'Cleanliness', 'Furniture', 'Other'])
      .withMessage('Invalid category.'),
    body('department').trim().notEmpty().withMessage('Department is required.'),
    body('location').trim().notEmpty().withMessage('Location is required.'),
    body('description')
      .trim()
      .isLength({ min: 12 })
      .withMessage('Description must be at least 12 characters.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    try {
      const { title, category, department, location, description } = req.body;
      const complaintId = await getNextComplaintId();
      const { priority, priorityScore, urgentReason } = analyzePriority({
        title,
        description,
        category,
        supportCount: 1,
      });

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

      const complaint = await Complaint.create({
        complaintId,
        title: title.trim(),
        category,
        department: department.trim(),
        location: location.trim(),
        description: description.trim(),
        imageUrl,
        priority,
        priorityScore,
        urgentReason,
        status: 'Submitted',
        reportedBy: req.user._id,
        supporters: [req.user._id],
        supportCount: 1,
        timeline: [
          {
            status: 'Submitted',
            at: new Date(),
            note: `Complaint logged by ${req.user.name}.`,
          },
        ],
      });

      return res.status(201).json({ complaint });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to submit complaint.' });
    }
  }
);

// Student: get my complaints
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const complaints = await Complaint.find({
      $or: [{ reportedBy: req.user._id }, { supporters: req.user._id }],
    })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ complaints });
  } catch {
    return res.status(500).json({ error: 'Failed to load your complaints.' });
  }
});

// Admin: get all complaints with filters & sorting
router.get('/', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { status, priority, category, location, search, sortBy = 'priority' } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (priority && priority !== 'All') filter.priority = priority;
    if (category && category !== 'All') filter.category = category;
    if (location && location !== 'All') filter.location = location;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ complaintId: regex }, { title: regex }, { location: regex }];
    }

    let sortSpec = { priorityScore: -1, createdAt: -1 };
    if (sortBy === 'students') sortSpec = { supportCount: -1, createdAt: -1 };
    if (sortBy === 'newest') sortSpec = { createdAt: -1 };

    const complaints = await Complaint.find(filter)
      .populate('reportedBy', 'name email rollNo')
      .sort(sortSpec)
      .lean();

    return res.json({ complaints });
  } catch {
    return res.status(500).json({ error: 'Failed to load complaints.' });
  }
});

// Track by complaintId (e.g. CF-2026-0001) or Mongo _id
router.get('/:complaintId', async (req, res) => {
  try {
    const { complaintId } = req.params;
    const query = complaintId.startsWith('CF-')
      ? { complaintId: complaintId.toUpperCase() }
      : { $or: [{ complaintId: complaintId.toUpperCase() }, { _id: complaintId }] };

    const complaint = await Complaint.findOne(query)
      .populate('reportedBy', 'name rollNo')
      .lean();

    if (!complaint) {
      return res.status(404).json({ error: `Complaint "${complaintId}" not found.` });
    }
    return res.json({ complaint });
  } catch {
    return res.status(404).json({ error: 'Complaint not found.' });
  }
});

// Support an existing complaint (+1) - once per user
router.post('/:id/support', requireAuth, async (req, res) => {
  try {
    const param = req.params.id;
    const query = param.startsWith('CF-') ? { complaintId: param } : { _id: param };
    const complaint = await Complaint.findOne(query);

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }
    if (complaint.status === 'Resolved') {
      return res.status(400).json({ error: 'Cannot support an already resolved complaint.' });
    }
    if (complaint.supporters.some((id) => id.toString() === req.user._id.toString())) {
      return res.status(409).json({ error: 'You have already supported this complaint.' });
    }

    complaint.supporters.push(req.user._id);
    complaint.supportCount = complaint.supporters.length;

    const { priority, priorityScore, urgentReason } = analyzePriority({
      title: complaint.title,
      description: complaint.description,
      category: complaint.category,
      supportCount: complaint.supportCount,
    });
    complaint.priority = priority;
    complaint.priorityScore = priorityScore;
    complaint.urgentReason = urgentReason;

    await complaint.save();
    return res.json({ complaint });
  } catch {
    return res.status(500).json({ error: 'Failed to support complaint.' });
  }
});

// Admin: assign staff, update status, add remark -> push timeline + notify student
router.patch('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { status, assignedTo, remark } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    const prevStatus = complaint.status;
    if (status) complaint.status = status;
    if (assignedTo !== undefined) complaint.assignedTo = assignedTo;
    if (status === 'Resolved' && !complaint.resolvedAt) {
      complaint.resolvedAt = new Date();
    }

    const noteText =
      remark?.trim() ||
      (status && status !== prevStatus
        ? `Status updated to ${status}${assignedTo ? ` (${assignedTo})` : ''}.`
        : `Assigned to ${assignedTo}.`);

    if (remark?.trim()) {
      complaint.remarks.push({
        text: remark.trim(),
        by: req.user.name,
        at: new Date(),
      });
    }

    complaint.timeline.push({
      status: complaint.status,
      at: new Date(),
      note: noteText,
    });

    await complaint.save();

    await Notification.create({
      user: complaint.reportedBy,
      complaint: complaint._id,
      complaintId: complaint.complaintId,
      message: `${complaint.complaintId} is now "${complaint.status}"${
        complaint.assignedTo ? ` • Assigned to ${complaint.assignedTo}` : ''
      }.`,
    });

    return res.json({ complaint });
  } catch {
    return res.status(500).json({ error: 'Failed to update complaint.' });
  }
});

// Student owner: submit 1-5 rating & feedback when Resolved (once)
router.post(
  '/:id/feedback',
  requireAuth,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('feedback').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    try {
      const complaint = await Complaint.findById(req.params.id);
      if (!complaint) {
        return res.status(404).json({ error: 'Complaint not found.' });
      }
      if (complaint.reportedBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: 'Only the reporting student can rate this fix.' });
      }
      if (complaint.status !== 'Resolved') {
        return res.status(400).json({ error: 'Feedback is only allowed after resolution.' });
      }
      if (complaint.rating !== null) {
        return res.status(409).json({ error: 'Feedback has already been submitted.' });
      }

      complaint.rating = Number(req.body.rating);
      complaint.feedback = req.body.feedback || '';
      await complaint.save();

      return res.json({ complaint });
    } catch {
      return res.status(500).json({ error: 'Failed to submit feedback.' });
    }
  }
);

export default router;
