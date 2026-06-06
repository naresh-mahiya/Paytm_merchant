import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { processImageOCR } from '../services/sarvam';
import Invoice from '../models/Invoice';
import Inventory from '../models/Inventory';
import Merchant from '../models/Merchant';

const router = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = 'uploads/invoices';
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/upload', authenticate, upload.single('invoice'), asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

  const imageBuffer = fs.readFileSync(req.file.path);
  const ocrText = await processImageOCR(imageBuffer, req.file.mimetype);

  let parsed: any = {};
  try {
    const jsonMatch = ocrText.match(/\{[\s\S]*\}/);
    if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
  } catch {
    parsed = parseOCRFallback(ocrText);
  }

  const invoice = await Invoice.create({
    merchantId: merchant._id.toString(),
    vendorName: parsed.vendorName || 'Unknown Vendor',
    invoiceNumber: parsed.invoiceNumber || `INV-${Date.now()}`,
    date: parsed.date ? new Date(parsed.date) : new Date(),
    items: (parsed.items || []).map((item: any) => ({
      name: item.name || '',
      quantity: item.quantity || 0,
      unit: item.unit || 'piece',
      price: item.price || 0,
      gstRate: item.gstRate || 18,
      total: item.total || (item.quantity || 0) * (item.price || 0),
    })),
    subtotal: parsed.subtotal || 0,
    gstAmount: parsed.gstAmount || 0,
    totalAmount: parsed.totalAmount || 0,
    imageUrl: `/uploads/invoices/${req.file.filename}`,
    rawText: ocrText,
  });

  // Auto-update inventory for each item
  for (const item of invoice.items) {
    const existing = await Inventory.findOne({
      merchantId: merchant._id.toString(),
      productName: { $regex: new RegExp(item.name, 'i') },
    });
    if (existing) {
      existing.currentStock += item.quantity;
      existing.lastUpdated = new Date();
      await existing.save();
    }
  }

  res.json({ success: true, data: { invoice } });
}));

router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const invoices = await Invoice.find({ merchantId: merchant._id.toString() })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  res.json({ success: true, data: { invoices } });
}));

function parseOCRFallback(text: string) {
  return {
    vendorName: 'Extracted Vendor',
    invoiceNumber: 'INV-' + Date.now(),
    items: [],
    subtotal: 0,
    gstAmount: 0,
    totalAmount: 0,
  };
}

export default router;
