import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import logger from '../utils/logger';

const SARVAM_BASE = 'https://api.sarvam.ai';
const SARVAM_KEY = process.env.SARVAM_API_KEY || '';

const sarvamHeaders = () => ({
  'api-subscription-key': SARVAM_KEY,
});

export async function speechToText(audioBuffer: Buffer, languageCode = 'hi-IN', mimeType = 'audio/webm'): Promise<string> {
  if (!SARVAM_KEY) return mockSTT();
  try {
    const ext = mimeType.split('/')[1]?.split(';')[0] || 'webm';
    const form = new FormData();
    form.append('file', audioBuffer, { filename: `audio.${ext}`, contentType: mimeType });
    form.append('language_code', languageCode);
    form.append('model', 'saaras:v2');
    form.append('with_timestamps', 'false');

    const res = await axios.post(`${SARVAM_BASE}/speech-to-text`, form, {
      headers: { ...form.getHeaders(), ...sarvamHeaders() },
    });
    return res.data.transcript || '';
  } catch (err: any) {
    logger.error('Sarvam STT error:', err?.response?.data || err.message);
    return '';
  }
}

export async function textToSpeech(text: string, languageCode = 'hi-IN', speakerName = 'meera'): Promise<Buffer | null> {
  if (!SARVAM_KEY) return null;
  try {
    const res = await axios.post(`${SARVAM_BASE}/text-to-speech`, {
      inputs: [text.slice(0, 500)],
      target_language_code: languageCode,
      speaker: speakerName,
      pitch: 0,
      pace: 1.0,
      loudness: 1.0,
      speech_sample_rate: 8000,
      enable_preprocessing: true,
      model: 'bulbul:v1',
    }, {
      headers: { 'Content-Type': 'application/json', ...sarvamHeaders() },
    });
    if (res.data?.audios?.[0]) {
      return Buffer.from(res.data.audios[0], 'base64');
    }
    return null;
  } catch (err: any) {
    logger.error('Sarvam TTS error:', err?.response?.data || err.message);
    return null;
  }
}

export async function translateText(text: string, sourceLang: string, targetLang: string): Promise<string> {
  if (!SARVAM_KEY) return text;
  try {
    const res = await axios.post(`${SARVAM_BASE}/translate`, {
      input: text,
      source_language_code: sourceLang,
      target_language_code: targetLang,
      speaker_gender: 'Male',
      mode: 'formal',
      model: 'mayura:v1',
      enable_preprocessing: false,
    }, {
      headers: { 'Content-Type': 'application/json', ...sarvamHeaders() },
    });
    return res.data.translated_text || text;
  } catch (err: any) {
    logger.error('Sarvam translate error:', err?.response?.data || err.message);
    return text;
  }
}

export async function detectLanguage(text: string): Promise<string> {
  if (!SARVAM_KEY) return 'hi-IN';
  try {
    const res = await axios.post(`${SARVAM_BASE}/text-lid`, {
      input: text,
    }, {
      headers: { 'Content-Type': 'application/json', ...sarvamHeaders() },
    });
    return res.data.language_code || 'hi-IN';
  } catch {
    return 'hi-IN';
  }
}

export async function sarvamLLM(messages: Array<{ role: string; content: string }>, systemPrompt?: string): Promise<string> {
  if (!SARVAM_KEY) return '';
  try {
    const payload: any = {
      model: 'sarvam-m',
      messages: systemPrompt
        ? [{ role: 'system', content: systemPrompt }, ...messages]
        : messages,
      temperature: 0.7,
      max_tokens: 512,
    };
    const res = await axios.post(`${SARVAM_BASE}/v1/chat/completions`, payload, {
      headers: { 'Content-Type': 'application/json', ...sarvamHeaders() },
    });
    return res.data.choices?.[0]?.message?.content || '';
  } catch (err: any) {
    logger.error('Sarvam LLM error:', err?.response?.data || err.message);
    return '';
  }
}

export async function processImageOCR(imageBuffer: Buffer, mimeType = 'image/jpeg'): Promise<string> {
  if (!SARVAM_KEY) return mockOCRText();
  try {
    const base64 = imageBuffer.toString('base64');
    const res = await axios.post(`${SARVAM_BASE}/v1/chat/completions`, {
      model: 'sarvam-m',
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: { url: `data:${mimeType};base64,${base64}` },
          },
          {
            type: 'text',
            text: 'Extract all text from this invoice/document. Return structured data including: vendor name, invoice number, date, line items (name, quantity, unit, price, GST rate), subtotal, GST amount, and total. Format as JSON.',
          },
        ],
      }],
      max_tokens: 1024,
    }, {
      headers: { 'Content-Type': 'application/json', ...sarvamHeaders() },
    });
    return res.data.choices?.[0]?.message?.content || mockOCRText();
  } catch (err: any) {
    logger.error('Sarvam OCR error:', err?.response?.data || err.message);
    return mockOCRText();
  }
}

function mockSTT(): string {
  const queries = [
    'Aaj ka collection kitna hua?',
    'Mera stock kab khatam hoga?',
    'Is mahine ka profit kitna hai?',
    'Loan ke liye eligible hoon kya?',
  ];
  return queries[Math.floor(Math.random() * queries.length)];
}

function mockOCRText(): string {
  return JSON.stringify({
    vendorName: 'Sharma Traders',
    invoiceNumber: 'INV-2024-' + Math.floor(Math.random() * 9999),
    date: new Date().toISOString().split('T')[0],
    items: [
      { name: 'Basmati Rice 5kg', quantity: 10, unit: 'bag', price: 350, gstRate: 5, total: 3675 },
      { name: 'Refined Oil 1L', quantity: 24, unit: 'bottle', price: 120, gstRate: 5, total: 3024 },
      { name: 'Sugar 1kg', quantity: 20, unit: 'pack', price: 45, gstRate: 5, total: 945 },
    ],
    subtotal: 7500,
    gstAmount: 375,
    totalAmount: 7875,
  });
}
