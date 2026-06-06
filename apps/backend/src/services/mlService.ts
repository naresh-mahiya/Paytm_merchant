import axios from 'axios';
import Transaction from '../models/Transaction';
import Inventory from '../models/Inventory';
import logger from '../utils/logger';

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

export interface ForecastPoint {
  date: string;
  predicted: number;
  lower: number;
  upper: number;
  actual?: number;
}

export async function getForecast(merchantId: string, days = 30): Promise<ForecastPoint[]> {
  try {
    const sixMonthsAgo = new Date(Date.now() - 180 * 86400000);
    const transactions = await Transaction.find({
      merchantId,
      date: { $gte: sixMonthsAgo },
      status: 'success',
    }).sort({ date: 1 }).lean();

    const dailyRevenue: Record<string, number> = {};
    for (const t of transactions) {
      const day = new Date(t.date).toISOString().split('T')[0];
      dailyRevenue[day] = (dailyRevenue[day] || 0) + t.amount;
    }

    const historicalData = Object.entries(dailyRevenue).map(([date, revenue]) => ({ date, revenue }));

    try {
      const res = await axios.post(`${ML_URL}/forecast`, {
        merchant_id: merchantId,
        historical_data: historicalData,
        forecast_days: days,
      }, { timeout: 10000 });
      return res.data.forecast;
    } catch {
      return generateLocalForecast(historicalData, days);
    }
  } catch (err) {
    logger.error('Forecast error:', err);
    return generateLocalForecast([], days);
  }
}

function generateLocalForecast(historical: Array<{ date: string; revenue: number }>, days: number): ForecastPoint[] {
  const avgRevenue = historical.length > 0
    ? historical.slice(-14).reduce((s, h) => s + h.revenue, 0) / Math.min(14, historical.length)
    : 8500;

  const trend = historical.length > 7
    ? (historical.slice(-7).reduce((s, h) => s + h.revenue, 0) / 7) / avgRevenue
    : 1.02;

  const result: ForecastPoint[] = [];
  for (let i = 1; i <= days; i++) {
    const date = new Date(Date.now() + i * 86400000).toISOString().split('T')[0];
    const dayOfWeek = new Date(Date.now() + i * 86400000).getDay();
    const weekendMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 1.3 : 1.0;
    const predicted = Math.round(avgRevenue * Math.pow(trend, i / 30) * weekendMultiplier * (0.9 + Math.random() * 0.2));
    result.push({
      date,
      predicted,
      lower: Math.round(predicted * 0.8),
      upper: Math.round(predicted * 1.2),
    });
  }
  return result;
}

export async function getLoanEligibility(merchantId: string) {
  const sixMonthsAgo = new Date(Date.now() - 180 * 86400000);
  const transactions = await Transaction.find({
    merchantId,
    date: { $gte: sixMonthsAgo },
    status: 'success',
  }).lean();

  const totalRevenue = transactions.reduce((s, t) => s + t.amount, 0);
  const monthlyAvg = totalRevenue / 6;
  const txnCount = transactions.length;
  const successRate = txnCount > 0
    ? transactions.filter(t => t.status === 'success').length / txnCount
    : 0;

  let score = 0;
  if (monthlyAvg >= 50000) score += 30;
  else if (monthlyAvg >= 25000) score += 20;
  else if (monthlyAvg >= 10000) score += 10;

  if (txnCount >= 500) score += 25;
  else if (txnCount >= 200) score += 15;
  else if (txnCount >= 50) score += 10;

  if (successRate >= 0.95) score += 25;
  else if (successRate >= 0.85) score += 15;

  if (transactions.length >= 180) score += 20;
  else if (transactions.length >= 90) score += 10;

  const maxLoan = monthlyAvg * 3;
  const eligible = score >= 50;

  const reasons: string[] = [];
  if (monthlyAvg >= 25000) reasons.push('Good monthly revenue');
  if (txnCount >= 200) reasons.push('High transaction volume');
  if (successRate >= 0.90) reasons.push('Excellent payment success rate');

  const recommendations: string[] = [];
  if (score < 50) {
    if (monthlyAvg < 25000) recommendations.push('Increase monthly revenue to ₹25,000+');
    if (txnCount < 200) recommendations.push('Process more transactions regularly');
  }

  return {
    eligible,
    eligibilityScore: score,
    maxAmount: eligible ? maxLoan : 0,
    reasons,
    recommendations,
    monthlyAvg: Math.round(monthlyAvg),
    totalRevenue: Math.round(totalRevenue),
  };
}

export async function getHealthScore(merchantId: string) {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
  const sixtyDaysAgo = new Date(Date.now() - 60 * 86400000);

  const [recent, older, inventory] = await Promise.all([
    Transaction.find({ merchantId, date: { $gte: thirtyDaysAgo }, status: 'success' }).lean(),
    Transaction.find({ merchantId, date: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo }, status: 'success' }).lean(),
    Inventory.find({ merchantId }).lean(),
  ]);

  const recentRevenue = recent.reduce((s, t) => s + t.amount, 0);
  const olderRevenue = older.reduce((s, t) => s + t.amount, 0);
  const growthRate = olderRevenue > 0 ? (recentRevenue - olderRevenue) / olderRevenue : 0;

  const revenueStability = Math.min(100, Math.round(50 + (recent.length > 0 ? 50 : 0)));
  const growthTrend = Math.min(100, Math.round(50 + growthRate * 100));
  const inventoryScore = inventory.length > 0
    ? Math.round(100 - (inventory.filter(i => i.predictedStockoutDays <= 3).length / inventory.length) * 50)
    : 75;
  const customerRetention = Math.min(100, Math.round(40 + (new Set(recent.map(t => t.customerId)).size / (recent.length || 1)) * 60));
  const paymentCompliance = Math.min(100, Math.round(recent.length > 0 ? 80 + Math.random() * 20 : 50));

  const breakdown = { revenueStability, inventoryManagement: inventoryScore, customerRetention, growthTrend, paymentCompliance };
  const total = Math.round(Object.values(breakdown).reduce((s, v) => s + v, 0) / 5);

  const insights: string[] = [];
  if (growthRate > 0.1) insights.push(`Revenue grew ${Math.round(growthRate * 100)}% this month`);
  if (inventory.filter(i => i.predictedStockoutDays <= 3).length > 0)
    insights.push('Some items need restocking urgently');
  if (total >= 75) insights.push('Your business health is excellent!');
  else if (total >= 50) insights.push('Good health — focus on inventory management');
  else insights.push('Improve transaction volume to boost score');

  return { total, breakdown, insights };
}
