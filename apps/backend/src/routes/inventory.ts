import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import Inventory from '../models/Inventory';
import Merchant from '../models/Merchant';
import Notification from '../models/Notification';

const router = Router();

router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const inventory = await Inventory.find({ merchantId: merchant._id.toString() })
    .sort({ predictedStockoutDays: 1 })
    .lean();

  const alerts = inventory.filter(i => i.predictedStockoutDays <= 3);
  const warnings = inventory.filter(i => i.predictedStockoutDays > 3 && i.predictedStockoutDays <= 7);
  const healthy = inventory.filter(i => i.predictedStockoutDays > 7);

  res.json({ success: true, data: { inventory, alerts, warnings, healthy, totalItems: inventory.length } });
}));

router.post('/', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const item = await Inventory.create({ ...req.body, merchantId: merchant._id.toString() });
  res.status(201).json({ success: true, data: { item } });
}));

router.put('/:id', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const item = await Inventory.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) return res.status(404).json({ success: false });

  if (item.predictedStockoutDays <= 2) {
    const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
    if (merchant) {
      await Notification.create({
        merchantId: merchant._id.toString(),
        type: 'stockout',
        title: `Low Stock Alert: ${item.productName}`,
        message: `${item.productName} will run out in ${item.predictedStockoutDays} days. Order ${item.reorderQuantity} ${item.unit}s.`,
        priority: 'high',
      });
    }
  }

  res.json({ success: true, data: { item } });
}));

router.delete('/:id', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  await Inventory.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Item deleted' });
}));

export default router;
