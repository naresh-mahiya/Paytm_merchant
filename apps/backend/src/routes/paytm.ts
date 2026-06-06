import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import Merchant from '../models/Merchant';
import Transaction from '../models/Transaction';

const router = Router();

// GET /api/paytm/qr — returns UPI QR details for the merchant
router.get('/qr', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false, message: 'Merchant not found' });

  const paytmVpa = `${merchant.paytmMid.toLowerCase()}@paytm`;
  const upiUrl = `upi://pay?pa=${paytmVpa}&pn=${encodeURIComponent(merchant.businessName)}&cu=INR`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&ecc=M&data=${encodeURIComponent(upiUrl)}`;

  res.json({
    success: true,
    data: {
      paytmVpa,
      upiUrl,
      qrImageUrl,
      merchantName: merchant.businessName,
      paytmMid: merchant.paytmMid,
      city: merchant.city,
    },
  });
}));

// GET /api/paytm/summary — Paytm-linked business summary
router.get('/summary', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false, message: 'Not found' });

  const merchantId = merchant._id.toString();
  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [todayTxns, monthTxns, totalCount] = await Promise.all([
    Transaction.aggregate([
      { $match: { merchantId, status: 'success', createdAt: { $gte: todayStart } } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.aggregate([
      { $match: { merchantId, status: 'success', createdAt: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.countDocuments({ merchantId }),
  ]);

  const paymentMethods = await Transaction.aggregate([
    { $match: { merchantId, status: 'success' } },
    { $group: { _id: '$type', count: { $sum: 1 }, revenue: { $sum: '$amount' } } },
    { $sort: { revenue: -1 } },
  ]);

  res.json({
    success: true,
    data: {
      connected: true,
      merchantName: merchant.businessName,
      paytmMid: merchant.paytmMid,
      city: merchant.city,
      gstNumber: merchant.gstNumber,
      todayCollection: todayTxns[0]?.total || 0,
      todayTxnCount: todayTxns[0]?.count || 0,
      monthCollection: monthTxns[0]?.total || 0,
      monthTxnCount: monthTxns[0]?.count || 0,
      totalTransactions: totalCount,
      paymentMethods: paymentMethods.map((p: any) => ({
        type: p._id || 'QR',
        count: p.count,
        revenue: p.revenue,
      })),
      lastSynced: new Date(),
    },
  });
}));

export default router;
