import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { generateWeeklyReport } from '../services/reportService';
import Merchant from '../models/Merchant';

const router = Router();

router.get('/weekly', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const pdfBuffer = await generateWeeklyReport(merchant._id.toString(), merchant.businessName);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="weekly-report-${new Date().toISOString().split('T')[0]}.pdf"`);
  res.send(pdfBuffer);
}));

export default router;
