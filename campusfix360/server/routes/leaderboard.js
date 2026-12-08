import express from 'express';
import Complaint from '../models/Complaint.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const [topReporters, topTeams] = await Promise.all([
      Complaint.aggregate([
        {
          $group: {
            _id: '$reportedBy',
            reports: { $sum: 1 },
            impact: { $sum: '$supportCount' },
          },
        },
        { $sort: { impact: -1, reports: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user',
          },
        },
        { $unwind: '$user' },
        {
          $project: {
            _id: 0,
            id: '$_id',
            name: '$user.name',
            rollNo: '$user.rollNo',
            reports: 1,
            impact: 1,
          },
        },
      ]),
      Complaint.aggregate([
        { $match: { assignedTo: { $ne: '' }, status: 'Resolved' } },
        {
          $group: {
            _id: '$assignedTo',
            resolved: { $sum: 1 },
            avgRating: { $avg: '$rating' },
          },
        },
        { $sort: { resolved: -1 } },
        {
          $project: {
            _id: 0,
            team: '$_id',
            resolved: 1,
            avgRating: { $ifNull: [{ $round: ['$avgRating', 1] }, 0] },
          },
        },
      ]),
    ]);

    return res.json({ topReporters, topTeams });
  } catch {
    return res.status(500).json({ error: 'Failed to load leaderboard.' });
  }
});

export default router;
