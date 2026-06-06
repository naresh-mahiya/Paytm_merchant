import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import Merchant from '../models/Merchant';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.get('/profile', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false, message: 'Merchant not found' });
  res.json({ success: true, merchant });
}));

router.put('/profile', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const updates = req.body;
  delete updates.userId;
  delete updates.paytmMid;

  const merchant = await Merchant.findOneAndUpdate(
    { userId: req.user._id.toString() },
    { $set: updates },
    { new: true }
  ).lean();
  res.json({ success: true, merchant });
}));

router.put('/language', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const { language } = req.body;
  await Merchant.findOneAndUpdate(
    { userId: req.user._id.toString() },
    { preferredLanguage: language }
  );
  res.json({ success: true, message: 'Language updated' });
}));

export default router;
