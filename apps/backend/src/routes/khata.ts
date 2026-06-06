import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { processImageOCR } from '../services/sarvam';
import KhataBook from '../models/KhataBook';
import Merchant from '../models/Merchant';

const router = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync('uploads/khata', { recursive: true });
    cb(null, 'uploads/khata');
  },
  filename: (_req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/upload', authenticate, upload.single('khata'), asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

  const imageBuffer = fs.readFileSync(req.file.path);
  const ocrPrompt = 'Extract customer names, amounts, dates, and whether it is given (credit/debit/udhaar) from this handwritten khata book. Return as JSON array of entries.';
  const ocrText = await processImageOCR(imageBuffer, req.file.mimetype);

  const entries: any[] = [];
  try {
    const match = ocrText.match(/\[[\s\S]*\]/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      for (const entry of parsed) {
        entries.push(await KhataBook.create({
          merchantId: merchant._id.toString(),
          customerName: entry.customerName || entry.name || 'Unknown',
          customerPhone: entry.phone || '',
          amount: entry.amount || 0,
          type: entry.type || 'debit',
          description: entry.description || 'Khata entry',
          date: entry.date ? new Date(entry.date) : new Date(),
          isPaid: entry.isPaid || false,
          source: 'ocr',
          imageUrl: `/uploads/khata/${req.file!.filename}`,
        }));
      }
    }
  } catch {
    // Create single fallback entry
    const entry = await KhataBook.create({
      merchantId: merchant._id.toString(),
      customerName: 'Extracted from Khata',
      amount: 0,
      type: 'debit',
      description: 'OCR processed entry',
      source: 'ocr',
      imageUrl: `/uploads/khata/${req.file.filename}`,
    });
    entries.push(entry);
  }

  res.json({ success: true, data: { entries, count: entries.length } });
}));

router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const entries = await KhataBook.find({ merchantId: merchant._id.toString() })
    .sort({ date: -1 })
    .limit(50)
    .lean();

  const totalDue = entries.filter(e => !e.isPaid && e.type === 'debit').reduce((s, e) => s + e.amount, 0);
  const totalGiven = entries.filter(e => !e.isPaid && e.type === 'credit').reduce((s, e) => s + e.amount, 0);

  res.json({ success: true, data: { entries, totalDue, totalGiven } });
}));

router.post('/', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const entry = await KhataBook.create({ ...req.body, merchantId: merchant._id.toString() });
  res.status(201).json({ success: true, data: { entry } });
}));

router.put('/:id/paid', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const entry = await KhataBook.findByIdAndUpdate(
    req.params.id,
    { isPaid: true, paidDate: new Date() },
    { new: true }
  );
  res.json({ success: true, data: { entry } });
}));

export default router;
