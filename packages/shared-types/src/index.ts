export interface Merchant {
  _id: string;
  userId: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  category: string;
  city: string;
  state: string;
  gstNumber?: string;
  paytmMid: string;
  preferredLanguage: Language;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  merchantId: string;
  amount: number;
  type: 'qr' | 'soundbox' | 'pos' | 'online';
  status: 'success' | 'pending' | 'failed' | 'refund';
  customerId?: string;
  productName?: string;
  category?: string;
  date: string;
  utrNumber: string;
}

export interface Product {
  _id: string;
  merchantId: string;
  name: string;
  sku: string;
  category: string;
  buyingPrice: number;
  sellingPrice: number;
  unit: string;
}

export interface InventoryItem {
  _id: string;
  merchantId: string;
  productId: string;
  product?: Product;
  currentStock: number;
  minStockLevel: number;
  reorderQuantity: number;
  dailySalesRate: number;
  predictedStockoutDays?: number;
  lastUpdated: string;
}

export interface ForecastData {
  date: string;
  predicted: number;
  lower: number;
  upper: number;
  actual?: number;
}

export interface DashboardMetrics {
  todayRevenue: number;
  weekRevenue: number;
  monthRevenue: number;
  totalTransactions: number;
  avgOrderValue: number;
  growthPercent: number;
  healthScore: number;
  recentTransactions: Transaction[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: Language;
  timestamp: string;
  audioUrl?: string;
}

export interface KhataEntry {
  _id: string;
  merchantId: string;
  customerName: string;
  customerPhone?: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  date: string;
  isPaid: boolean;
}

export interface InvoiceData {
  _id: string;
  merchantId: string;
  vendorName: string;
  invoiceNumber: string;
  date: string;
  items: InvoiceItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  imageUrl: string;
  processedAt: string;
}

export interface InvoiceItem {
  name: string;
  quantity: number;
  unit: string;
  price: number;
  gstRate: number;
  total: number;
}

export interface LoanEligibility {
  eligible: boolean;
  eligibilityScore: number;
  maxAmount: number;
  reasons: string[];
  recommendations: string[];
}

export interface HealthScore {
  total: number;
  breakdown: {
    revenueStability: number;
    inventoryManagement: number;
    customerRetention: number;
    growthTrend: number;
    paymentCompliance: number;
  };
  insights: string[];
}

export interface Notification {
  _id: string;
  merchantId: string;
  type: 'stockout' | 'anomaly' | 'insight' | 'loan' | 'gst';
  title: string;
  message: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

export type Language = 'hi' | 'en' | 'ta' | 'te' | 'mr' | 'bn' | 'gu' | 'kn';

export const LANGUAGE_NAMES: Record<Language, string> = {
  hi: 'हिंदी',
  en: 'English',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  mr: 'मराठी',
  bn: 'বাংলা',
  gu: 'ગુજરાતી',
  kn: 'ಕನ್ನಡ',
};
