import express from 'express';
import Notification from '../models/Notification.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    return res.json({ notifications });
  } catch {
    return res.status(500).json({ error: 'Failed to load notifications.' });
  }
});

router.patch('/:id/read', requireAuth, async (req, res) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    );
    if (!notif) {
      return res.status(404).json({ error: 'Notification not found.' });
    }
    return res.json({ notification: notif });
  } catch {
    return res.status(500).json({ error: 'Failed to mark notification read.' });
  }
});

export default router;
