import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import Notification from '../models/Notification';
import Merchant from '../models/Merchant';

const router = Router();

router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const notifications = await Notification.find({ merchantId: merchant._id.toString() })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const unreadCount = notifications.filter(n => !n.read).length;
  res.json({ success: true, data: { notifications, unreadCount } });
}));

router.put('/:id/read', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  await Notification.findByIdAndUpdate(req.params.id, { read: true });
  res.json({ success: true });
}));

router.put('/read-all', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  await Notification.updateMany({ merchantId: merchant._id.toString(), read: false }, { read: true });
  res.json({ success: true });
}));

export default router;
