import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import Transaction from '../models/Transaction';
import Merchant from '../models/Merchant';

const router = Router();

router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const { page = 1, limit = 20, status, type, from, to } = req.query;
  const filter: any = { merchantId: merchant._id.toString() };

  if (status) filter.status = status;
  if (type) filter.type = type;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from as string);
    if (to) filter.date.$lte = new Date(to as string);
  }

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ date: -1 })
      .skip((+page - 1) * +limit)
      .limit(+limit)
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  res.json({ success: true, data: { transactions, total, page: +page, limit: +limit } });
}));

router.get('/analytics', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const merchantId = merchant._id.toString();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

  const transactions = await Transaction.find({
    merchantId,
    date: { $gte: thirtyDaysAgo },
    status: 'success',
  }).lean();

  const byType: Record<string, number> = {};
  const byDay: Record<string, number> = {};

  for (const t of transactions) {
    byType[t.type] = (byType[t.type] || 0) + t.amount;
    const day = new Date(t.date).toLocaleDateString('en-IN', { weekday: 'short' });
    byDay[day] = (byDay[day] || 0) + t.amount;
  }

  res.json({
    success: true,
    data: {
      byPaymentType: Object.entries(byType).map(([name, value]) => ({ name, value })),
      byDayOfWeek: Object.entries(byDay).map(([day, value]) => ({ day, value })),
      totalRevenue: transactions.reduce((s, t) => s + t.amount, 0),
      totalCount: transactions.length,
    },
  });
}));

export default router;
