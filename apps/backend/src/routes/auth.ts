import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Merchant from '../models/Merchant';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, phone, businessName, city, state, category, language } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }

  const user = await User.create({ name, email, password, phone });

  const paytmMid = 'MID' + Date.now().toString().slice(-8);
  const merchant = await Merchant.create({
    userId: user._id.toString(),
    businessName: businessName || name + "'s Business",
    ownerName: name,
    phone,
    email,
    category: category || 'General',
    city: city || 'Mumbai',
    state: state || 'Maharashtra',
    paytmMid,
    preferredLanguage: language || 'hi',
  });

  await User.findByIdAndUpdate(user._id, { merchantId: merchant._id.toString() });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });

  res.status(201).json({
    success: true,
    token,
    user: { id: user._id, name, email, phone },
    merchant: { id: merchant._id, businessName: merchant.businessName, paytmMid },
  });
}));

router.post('/login', asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  const merchant = await Merchant.findOne({ userId: user._id.toString() }).lean();

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });

  res.json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    merchant,
  });
}));

router.get('/me', asyncHandler(async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ success: false });

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any;
  const user = await User.findById(decoded.id).lean();
  if (!user) return res.status(404).json({ success: false });

  const merchant = await Merchant.findOne({ userId: user._id.toString() }).lean();
  res.json({ success: true, user, merchant });
}));

export default router;
