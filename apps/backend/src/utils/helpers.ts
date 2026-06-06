import { Request } from 'express';

export function getMerchantId(req: Request): string {
  return (req as any).merchant?._id?.toString() || (req as any).user?.merchantId || '';
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
}

export function getDateRange(period: 'today' | 'week' | 'month' | 'year') {
  const now = new Date();
  const start = new Date();
  if (period === 'today') start.setHours(0, 0, 0, 0);
  else if (period === 'week') start.setDate(now.getDate() - 7);
  else if (period === 'month') start.setDate(now.getDate() - 30);
  else start.setFullYear(now.getFullYear() - 1);
  return { start, end: now };
}

let utrCounter = 0;
export function generateUTR(): string {
  utrCounter++;
  return 'UTR' + Date.now().toString().slice(-8) + String(utrCounter).padStart(5, '0') + Math.random().toString(36).slice(2, 4).toUpperCase();
}
