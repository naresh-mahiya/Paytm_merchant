import { GoogleGenerativeAI } from '@google/generative-ai';
import { sarvamLLM, translateText } from './sarvam';
import Transaction from '../models/Transaction';
import Inventory from '../models/Inventory';
import logger from '../utils/logger';

const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

const BUSINESS_SYSTEM_PROMPT = `You are a helpful AI business assistant for Indian small merchants using Paytm.
You help them understand their business data, give advice in simple language, and assist with GST, inventory, and finance questions.
Always respond in the same language the user wrote in. Be concise and practical.
When giving numbers, use Indian format (lakhs, crores). Always be encouraging and supportive.`;

const LANGUAGE_MAP: Record<string, string> = {
  'hi': 'Hindi', 'hi-IN': 'Hindi',
  'en': 'English', 'en-IN': 'English',
  'ta': 'Tamil', 'ta-IN': 'Tamil',
  'te': 'Telugu', 'te-IN': 'Telugu',
  'mr': 'Marathi', 'mr-IN': 'Marathi',
  'bn': 'Bengali', 'bn-IN': 'Bengali',
};

export async function generateBusinessResponse(
  userMessage: string,
  language: string,
  merchantId: string,
  conversationHistory: Array<{ role: string; content: string }>
): Promise<string> {
  const context = await getMerchantContext(merchantId);
  const langName = LANGUAGE_MAP[language] || 'Hindi';

  const systemWithContext = `${BUSINESS_SYSTEM_PROMPT}

Current merchant business context:
${context}

IMPORTANT: Always respond in ${langName}. Keep response under 150 words. Be conversational and helpful.`;

  const messages = [
    ...conversationHistory.slice(-6),
    { role: 'user', content: userMessage },
  ];

  let response = await sarvamLLM(messages, systemWithContext);

  if (!response && genAI) {
    response = await geminiResponse(userMessage, systemWithContext, conversationHistory);
  }

  if (!response) {
    response = generateFallbackResponse(userMessage, language, context);
  }

  return response;
}

async function getMerchantContext(merchantId: string): Promise<string> {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayTxns, weekTxns, inventory] = await Promise.all([
      Transaction.find({ merchantId, date: { $gte: today }, status: 'success' }).lean(),
      Transaction.find({
        merchantId,
        date: { $gte: new Date(Date.now() - 7 * 86400000) },
        status: 'success',
      }).lean(),
      Inventory.find({ merchantId }).lean(),
    ]);

    const todayRevenue = todayTxns.reduce((s, t) => s + t.amount, 0);
    const weekRevenue = weekTxns.reduce((s, t) => s + t.amount, 0);
    const lowStockItems = inventory.filter(i => i.predictedStockoutDays <= 3);

    return `Today's revenue: ₹${todayRevenue.toLocaleString('en-IN')}
This week's revenue: ₹${weekRevenue.toLocaleString('en-IN')}
Today's transactions: ${todayTxns.length}
Low stock items (running out in ≤3 days): ${lowStockItems.map(i => i.productName).join(', ') || 'None'}
Total inventory items: ${inventory.length}`;
  } catch {
    return 'Business data currently unavailable.';
  }
}

async function geminiResponse(
  userMessage: string,
  systemPrompt: string,
  history: Array<{ role: string; content: string }>
): Promise<string> {
  try {
    const model = genAI!.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const chat = model.startChat({
      systemInstruction: systemPrompt,
      history: history.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
    });
    const result = await chat.sendMessage(userMessage);
    return result.response.text();
  } catch (err) {
    logger.error('Gemini error:', err);
    return '';
  }
}

function generateFallbackResponse(message: string, language: string, context: string): string {
  const msg = message.toLowerCase();
  const isHindi = language.startsWith('hi');

  if (msg.includes('collection') || msg.includes('revenue') || msg.includes('kitna')) {
    const match = context.match(/Today's revenue: (₹[\d,]+)/);
    const rev = match?.[1] || '₹0';
    return isHindi
      ? `Aaj aapki collection ${rev} hai. Acha chal raha hai! Transactions bhi ho rahe hain.`
      : `Today's collection is ${rev}. Keep it up!`;
  }
  if (msg.includes('stock') || msg.includes('inventory')) {
    return isHindi
      ? 'Aapke kuch items ka stock kam ho raha hai. Inventory page check karein alerts ke liye.'
      : 'Some items are running low on stock. Check the inventory page for alerts.';
  }
  if (msg.includes('loan') || msg.includes('eligible')) {
    return isHindi
      ? 'Aapki transactions dekh kar lagta hai aap Paytm Merchant Loan ke liye eligible ho sakte hain. Loan section mein check karein.'
      : 'Based on your transaction history, you may be eligible for Paytm Merchant Loan. Check the loan section.';
  }
  if (msg.includes('gst') || msg.includes('tax')) {
    return isHindi
      ? 'GST ke baare mein: 5% daily use items, 12% processed food, 18% electronics aur general goods pe lagta hai. Koi specific sawaal hai?'
      : 'GST rates: 5% on daily items, 12% on processed food, 18% on electronics and general goods. Any specific question?';
  }

  return isHindi
    ? 'Main aapka AI business assistant hoon. Aap mujhse sales, inventory, GST, ya loan ke baare mein pooch sakte hain!'
    : 'I am your AI business assistant. Ask me about sales, inventory, GST, or loans!';
}

export async function generateGSTAdvice(question: string, language: string): Promise<string> {
  const prompt = `You are a GST expert for Indian small businesses. Answer this question concisely in ${LANGUAGE_MAP[language] || 'Hindi'}: ${question}`;
  const response = await sarvamLLM([{ role: 'user', content: prompt }]);
  if (response) return response;

  const isHindi = language.startsWith('hi');
  return isHindi
    ? 'GST ke liye: regular dealer ke liye quarterly filing, composition scheme wale ke liye monthly. Invoice mein GSTIN zaroori hai.'
    : 'For GST: quarterly filing for regular dealers, monthly for composition scheme. GSTIN is mandatory on invoices.';
}

export async function generateBusinessInsights(merchantId: string): Promise<string[]> {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
    const [transactions, inventory] = await Promise.all([
      Transaction.find({ merchantId, date: { $gte: thirtyDaysAgo }, status: 'success' }).lean(),
      Inventory.find({ merchantId }).lean(),
    ]);

    const insights: string[] = [];
    const totalRevenue = transactions.reduce((s, t) => s + t.amount, 0);
    const avgDaily = totalRevenue / 30;

    if (avgDaily > 0) {
      insights.push(`Your average daily revenue is ₹${Math.round(avgDaily).toLocaleString('en-IN')}`);
    }

    const criticalStock = inventory.filter(i => i.predictedStockoutDays <= 2);
    if (criticalStock.length > 0) {
      insights.push(`${criticalStock.length} items will run out of stock within 2 days`);
    }

    const categories = transactions.reduce((acc: Record<string, number>, t) => {
      const cat = t.category || 'General';
      acc[cat] = (acc[cat] || 0) + t.amount;
      return acc;
    }, {});
    const topCat = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
    if (topCat) {
      insights.push(`${topCat[0]} is your highest revenue category`);
    }

    return insights;
  } catch {
    return ['Check your dashboard for latest insights'];
  }
}
