import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { generateBusinessResponse, generateGSTAdvice } from '../services/aiService';
import Conversation from '../models/Conversation';
import Merchant from '../models/Merchant';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.post('/message', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const { message, language = 'hi', sessionId } = req.body;

  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const merchantId = merchant._id.toString();
  const sid = sessionId || uuidv4();

  let conversation = await Conversation.findOne({ merchantId, sessionId: sid });
  if (!conversation) {
    conversation = await Conversation.create({ merchantId, sessionId: sid, messages: [] });
  }

  const history = conversation.messages.slice(-10).map(m => ({
    role: m.role,
    content: m.content,
  }));

  const isGSTQuestion = /gst|tax|invoice|return|filing|itc|hsn/i.test(message);
  const response = isGSTQuestion
    ? await generateGSTAdvice(message, language)
    : await generateBusinessResponse(message, language, merchantId, history);

  conversation.messages.push(
    { role: 'user', content: message, language, timestamp: new Date() },
    { role: 'assistant', content: response, language, timestamp: new Date() }
  );
  await conversation.save();

  res.json({ success: true, data: { message: response, sessionId: sid, language } });
}));

router.get('/history', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const { sessionId } = req.query;
  const filter: any = { merchantId: merchant._id.toString() };
  if (sessionId) filter.sessionId = sessionId;

  const conversations = await Conversation.find(filter).sort({ createdAt: -1 }).limit(5).lean();
  res.json({ success: true, data: conversations });
}));

router.delete('/history', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  await Conversation.deleteMany({ merchantId: merchant._id.toString() });
  res.json({ success: true, message: 'Chat history cleared' });
}));

export default router;
