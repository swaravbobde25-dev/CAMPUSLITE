import express from 'express';
import Complaint from '../models/Complaint.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Public live stats for Landing Page (returns 0s when DB is empty)
router.get('/public-stats', async (_req, res) => {
  try {
    const [total, resolved, urgent, ratingAgg] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Resolved' }),
      Complaint.countDocuments({
        priority: { $in: ['High', 'Critical'] },
        status: { $ne: 'Resolved' },
      }),
      Complaint.aggregate([
        { $match: { rating: { $ne: null } } },
        { $group: { _id: null, avg: { $avg: '$rating' } } },
      ]),
    ]);

    const avgRating = ratingAgg[0]?.avg ? Number(ratingAgg[0].avg.toFixed(1)) : 0;
    return res.json({ total, resolved, urgent, avgRating });
  } catch {
    return res.status(500).json({ error: 'Failed to load public stats.' });
  }
});

// Public heatmap data (per-location unresolved counts + recent complaints)
router.get('/heatmap', async (_req, res) => {
  try {
    const [locationAgg, recentComplaints] = await Promise.all([
      Complaint.aggregate([
        {
          $group: {
            _id: '$location',
            totalCount: { $sum: 1 },
            openCount: {
              $sum: { $cond: [{ $ne: ['$status', 'Resolved'] }, 1, 0] },
            },
          },
        },
      ]),
      Complaint.find()
        .select('complaintId title category location status priority priorityScore supportCount createdAt')
        .sort({ priorityScore: -1, createdAt: -1 })
        .limit(50)
        .lean(),
    ]);

    return res.json({ locations: locationAgg, complaints: recentComplaints });
  } catch {
    return res.status(500).json({ error: 'Failed to load heatmap data.' });
  }
});

// Admin analytics using MongoDB aggregation pipelines
router.get('/', requireAuth, requireRole('admin'), async (_req, res) => {
  try {
    const [
      byCategory,
      byStatus,
      byLocation,
      overTime,
      avgResolutionAgg,
      avgRatingAgg,
      topHotspots,
    ] = await Promise.all([
      Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $project: { name: '$_id', value: '$count', _id: 0 } },
      ]),
      Complaint.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { status: '$_id', count: '$count', _id: 0 } },
      ]),
      Complaint.aggregate([
        {
          $group: {
            _id: '$location',
            Resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
            Pending: { $sum: { $cond: [{ $ne: ['$status', 'Resolved'] }, 1, 0] } },
          },
        },
        { $project: { location: '$_id', Resolved: 1, Pending: 1, _id: 0 } },
      ]),
      Complaint.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            complaints: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
        { $project: { day: '$_id', complaints: 1, _id: 0 } },
      ]),
      Complaint.aggregate([
        { $match: { status: 'Resolved', resolvedAt: { $ne: null } } },
        {
          $project: {
            hours: {
              $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 3600000],
            },
          },
        },
        { $group: { _id: null, avgHours: { $avg: '$hours' } } },
      ]),
      Complaint.aggregate([
        { $match: { rating: { $ne: null } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } },
      ]),
      Complaint.aggregate([
        { $match: { status: { $ne: 'Resolved' } } },
        { $group: { _id: '$location', openCount: { $sum: 1 } } },
        { $sort: { openCount: -1 } },
        { $limit: 5 },
        { $project: { location: '$_id', openCount: 1, _id: 0 } },
      ]),
    ]);

    return res.json({
      byCategory,
      byStatus,
      byLocation,
      overTime,
      avgResolutionHours: avgResolutionAgg[0]?.avgHours
        ? Number(avgResolutionAgg[0].avgHours.toFixed(1))
        : 0,
      avgRating: avgRatingAgg[0]?.avgRating
        ? Number(avgRatingAgg[0].avgRating.toFixed(1))
        : 0,
      topHotspots,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to compute analytics.' });
  }
});

export default router;
