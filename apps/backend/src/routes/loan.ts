import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { getLoanEligibility } from '../services/mlService';
import Merchant from '../models/Merchant';

const router = Router();

router.get('/eligibility', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const eligibility = await getLoanEligibility(merchant._id.toString());
  res.json({ success: true, data: eligibility });
}));

export default router;
