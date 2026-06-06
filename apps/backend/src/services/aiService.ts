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

  const todayMatch = context.match(/Today's revenue: (₹[\d,]+)/);
  const weekMatch = context.match(/This week's revenue: (₹[\d,]+)/);
  const txnMatch = context.match(/Today's transactions: (\d+)/);
  const todayRev = todayMatch?.[1] || '₹0';
  const weekRev = weekMatch?.[1] || '₹0';
  const txnCount = txnMatch?.[1] || '0';

  if (msg.includes('collection') || msg.includes('revenue') || msg.includes('aaj') || msg.includes('today') || msg.includes('kitna')) {
    return isHindi
      ? `Aaj aapki collection ${todayRev} hai aur ${txnCount} transactions hue hain. Is hafte total ${weekRev} hua hai.`
      : `Today's collection is ${todayRev} with ${txnCount} transactions. This week's total is ${weekRev}.`;
  }
  if (msg.includes('week') || msg.includes('hafte') || msg.includes('weekly')) {
    return isHindi
      ? `Is hafte aapki total collection ${weekRev} hai. Aaj ${todayRev} hua.`
      : `This week's collection is ${weekRev}. Today's contribution is ${todayRev}.`;
  }
  if (msg.includes('stock') || msg.includes('inventory') || msg.includes('item') || msg.includes('product')) {
    const lowMatch = context.match(/Low stock items[^:]*: ([^\n]+)/);
    const low = lowMatch?.[1] || 'None';
    return isHindi
      ? `Low stock alerts: ${low}. Inventory page pe jaake full details dekhein aur reorder karein.`
      : `Low stock items: ${low}. Visit the Inventory page for details and to reorder.`;
  }
  if (msg.includes('loan') || msg.includes('eligible') || msg.includes('finance') || msg.includes('credit')) {
    return isHindi
      ? `Aapki transaction history ke basis pe aap Paytm Merchant Loan ke liye eligible ho sakte hain. Is hafte ${weekRev} ka business hua hai jo ek strong indicator hai.`
      : `Based on your ${weekRev} weekly revenue, you may qualify for a Paytm Merchant Loan. Check the Loan section for your eligibility.`;
  }
  if (msg.includes('gst') || msg.includes('tax') || msg.includes('invoice') || msg.includes('filing')) {
    return isHindi
      ? 'GST rates: 5% daily use items pe, 12% processed food pe, 18% electronics aur general goods pe. Composition scheme mein quarterly filing hoti hai. Koi specific sawaal poochhein?'
      : 'GST rates: 5% on daily items, 12% on processed food, 18% on electronics. Quarterly filing for regular dealers, monthly for composition scheme. Any specific question?';
  }
  if (msg.includes('profit') || msg.includes('margin') || msg.includes('faida') || msg.includes('munafa')) {
    return isHindi
      ? `Aaj ${todayRev} ki collection hui hai. Profit calculate karne ke liye apne expenses aur purchase cost ko Revenue se minus karein. Reports page pe detailed analytics milega.`
      : `Today's revenue is ${todayRev}. To calculate profit, subtract your expenses and cost of goods from revenue. Check the Reports page for detailed analytics.`;
  }
  if (msg.includes('forecast') || msg.includes('predict') || msg.includes('kal') || msg.includes('tomorrow') || msg.includes('future')) {
    return isHindi
      ? `Is hafte ${weekRev} ke basis pe, kal aur aagle kuch din ka trend Forecasting page pe dekh sakte hain. Wahan AI-based predictions hain.`
      : `Based on this week's ${weekRev}, check the Forecasting page for AI-based predictions for the coming days.`;
  }
  if (msg.includes('transaction') || msg.includes('payment') || msg.includes('sale')) {
    return isHindi
      ? `Aaj ${txnCount} transactions hue hain, total collection ${todayRev}. Sab transactions Transactions page pe milenge.`
      : `${txnCount} transactions today totaling ${todayRev}. View all details on the Transactions page.`;
  }

  return isHindi
    ? `Main aapka AI business assistant hoon. Aap mujhse pooch sakte hain:\n• Aaj/is hafte ki collection\n• Stock aur inventory alerts\n• GST aur tax advice\n• Loan eligibility\n• Sales forecast\n• Profit analysis\n\nKya jaanna chahte hain?`
    : `I'm your AI business assistant. You can ask me about:\n• Today's or weekly revenue\n• Stock and inventory alerts\n• GST and tax advice\n• Loan eligibility\n• Sales forecast\n• Profit analysis\n\nWhat would you like to know?`;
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
