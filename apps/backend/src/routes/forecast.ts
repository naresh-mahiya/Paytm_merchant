import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { getForecast } from '../services/mlService';
import { cacheGet, cacheSet } from '../config/redis';
import Merchant from '../models/Merchant';

const router = Router();

router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const merchantId = merchant._id.toString();
  const days = parseInt(req.query.days as string) || 30;
  const cacheKey = `forecast:${merchantId}:${days}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  const forecast = await getForecast(merchantId, days);

  const response = {
    success: true,
    data: {
      forecast,
      totalPredicted: forecast.reduce((s, f) => s + f.predicted, 0),
      avgPredicted: Math.round(forecast.reduce((s, f) => s + f.predicted, 0) / forecast.length),
      period: days,
    },
  };

  await cacheSet(cacheKey, JSON.stringify(response), 300);
  res.json(response);
}));

export default router;
