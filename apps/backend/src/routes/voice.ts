import { Router, Response } from 'express';
import multer from 'multer';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { speechToText, textToSpeech, detectLanguage } from '../services/sarvam';
import { generateBusinessResponse } from '../services/aiService';
import Merchant from '../models/Merchant';
import fs from 'fs';
import path from 'path';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const LANG_CODE_MAP: Record<string, string> = {
  'hi': 'hi-IN', 'en': 'en-IN', 'ta': 'ta-IN',
  'te': 'te-IN', 'mr': 'mr-IN', 'bn': 'bn-IN',
};

router.post('/transcribe', authenticate, upload.single('audio'), asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const language = req.body.language || merchant.preferredLanguage || 'hi';
  const langCode = LANG_CODE_MAP[language] || 'hi-IN';

  const audioBuffer = req.file?.buffer;
  if (!audioBuffer) {
    return res.status(400).json({ success: false, message: 'No audio file provided' });
  }

  const transcript = await speechToText(audioBuffer, langCode, req.file?.mimetype || 'audio/webm');
  res.json({ success: true, data: { transcript, language, langCode } });
}));

router.post('/query', authenticate, upload.single('audio'), asyncHandler(async (req: AuthRequest, res: Response) => {
  const merchant = await Merchant.findOne({ userId: req.user._id.toString() }).lean();
  if (!merchant) return res.status(404).json({ success: false });

  const language = req.body.language || merchant.preferredLanguage || 'hi';
  const langCode = LANG_CODE_MAP[language] || 'hi-IN';
  const merchantId = merchant._id.toString();

  let userText = req.body.text || '';

  if (req.file?.buffer && !userText) {
    userText = await speechToText(req.file.buffer, langCode, req.file.mimetype || 'audio/webm');
  }

  if (!userText) {
    return res.status(400).json({ success: false, message: 'No audio or text provided' });
  }

  const responseText = await generateBusinessResponse(userText, language, merchantId, []);

  const audioBuffer = await textToSpeech(responseText, langCode);
  let audioBase64: string | null = null;
  if (audioBuffer) {
    audioBase64 = audioBuffer.toString('base64');
  }

  res.json({
    success: true,
    data: {
      userText,
      responseText,
      audioBase64,
      language,
    },
  });
}));

router.post('/tts', authenticate, asyncHandler(async (req: AuthRequest, res: Response) => {
  const { text, language = 'hi' } = req.body;
  const langCode = LANG_CODE_MAP[language] || 'hi-IN';

  const audioBuffer = await textToSpeech(text, langCode);
  if (audioBuffer) {
    res.json({ success: true, data: { audioBase64: audioBuffer.toString('base64') } });
  } else {
    res.json({ success: true, data: { audioBase64: null, message: 'TTS not available' } });
  }
}));

export default router;
