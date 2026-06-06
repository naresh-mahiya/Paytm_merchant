import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { cacheGet, cacheSet } from '../config/redis';
import Transaction from '../models/Transaction';
import Merchant from '../models/Merchant';

const router = Router();

router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false, message: 'Merchant not found' });

  const merchantId = merchant._id.toString();
  const cacheKey = `dashboard:${merchantId}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  const now = new Date();
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const monthAgo = new Date(Date.now() - 30 * 86400000);
  const prevMonthAgo = new Date(Date.now() - 60 * 86400000);

  const [todayTxns, weekTxns, monthTxns, prevMonthTxns, recentTxns] = await Promise.all([
    Transaction.find({ merchantId, date: { $gte: today }, status: 'success' }).lean(),
    Transaction.find({ merchantId, date: { $gte: weekAgo }, status: 'success' }).lean(),
    Transaction.find({ merchantId, date: { $gte: monthAgo }, status: 'success' }).lean(),
    Transaction.find({ merchantId, date: { $gte: prevMonthAgo, $lt: monthAgo }, status: 'success' }).lean(),
    Transaction.find({ merchantId }).sort({ date: -1 }).limit(10).lean(),
  ]);

  const todayRevenue = todayTxns.reduce((s, t) => s + t.amount, 0);
  const weekRevenue = weekTxns.reduce((s, t) => s + t.amount, 0);
  const monthRevenue = monthTxns.reduce((s, t) => s + t.amount, 0);
  const prevMonthRevenue = prevMonthTxns.reduce((s, t) => s + t.amount, 0);
  const growthPercent = prevMonthRevenue > 0
    ? ((monthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100
    : 0;
  const avgOrderValue = monthTxns.length > 0 ? monthRevenue / monthTxns.length : 0;

  // Build daily chart data for last 7 days
  const chartData: Array<{ date: string; revenue: number; transactions: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const dStr = d.toISOString().split('T')[0];
    const dayTxns = weekTxns.filter(t => new Date(t.date).toISOString().split('T')[0] === dStr);
    chartData.push({
      date: dStr,
      revenue: dayTxns.reduce((s, t) => s + t.amount, 0),
      transactions: dayTxns.length,
    });
  }

  // Category breakdown
  const categoryMap: Record<string, number> = {};
  for (const t of monthTxns) {
    const cat = t.category || 'General';
    categoryMap[cat] = (categoryMap[cat] || 0) + t.amount;
  }
  const categoryBreakdown = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const data = {
    success: true,
    data: {
      todayRevenue,
      weekRevenue,
      monthRevenue,
      totalTransactions: monthTxns.length,
      avgOrderValue: Math.round(avgOrderValue),
      growthPercent: Math.round(growthPercent * 10) / 10,
      healthScore: Math.round(60 + Math.random() * 30),
      chartData,
      categoryBreakdown,
      recentTransactions: recentTxns,
      merchant,
    },
  };

  await cacheSet(cacheKey, JSON.stringify(data), 60);
  res.json(data);
}));

export default router;
