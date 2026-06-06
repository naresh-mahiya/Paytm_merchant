import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from '../models/User';
import Merchant from '../models/Merchant';
import Transaction from '../models/Transaction';
import Inventory from '../models/Inventory';
import KhataBook from '../models/KhataBook';
import Notification from '../models/Notification';
import { generateUTR } from '../utils/helpers';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/paytm-merchant-copilot';

const CATEGORIES = ['Grocery', 'Electronics', 'Clothing', 'Food & Beverage', 'Medical', 'Stationary'];
const PAYMENT_TYPES = ['qr', 'soundbox', 'pos', 'online'] as const;
const PRODUCTS = [
  { name: 'Basmati Rice 5kg', category: 'Grocery', buyingPrice: 280, sellingPrice: 350, unit: 'bag', dailySales: 4 },
  { name: 'Refined Oil 1L', category: 'Grocery', buyingPrice: 110, sellingPrice: 135, unit: 'bottle', dailySales: 6 },
  { name: 'Tata Salt 1kg', category: 'Grocery', buyingPrice: 20, sellingPrice: 25, unit: 'pack', dailySales: 8 },
  { name: 'Sugar 1kg', category: 'Grocery', buyingPrice: 38, sellingPrice: 48, unit: 'pack', dailySales: 5 },
  { name: 'Atta 10kg', category: 'Grocery', buyingPrice: 320, sellingPrice: 400, unit: 'bag', dailySales: 3 },
  { name: 'Milk 500ml', category: 'Grocery', buyingPrice: 25, sellingPrice: 30, unit: 'packet', dailySales: 15 },
  { name: 'Maggi 70g', category: 'Food & Beverage', buyingPrice: 12, sellingPrice: 15, unit: 'pack', dailySales: 20 },
  { name: 'Biscuits Parle-G', category: 'Food & Beverage', buyingPrice: 5, sellingPrice: 7, unit: 'pack', dailySales: 30 },
  { name: 'Cold Drink 600ml', category: 'Food & Beverage', buyingPrice: 30, sellingPrice: 40, unit: 'bottle', dailySales: 12 },
  { name: 'Chips Lays 26g', category: 'Food & Beverage', buyingPrice: 12, sellingPrice: 20, unit: 'pack', dailySales: 18 },
  { name: 'Shampoo 100ml', category: 'Grocery', buyingPrice: 65, sellingPrice: 85, unit: 'bottle', dailySales: 2 },
  { name: 'Soap Lux 100g', category: 'Grocery', buyingPrice: 28, sellingPrice: 38, unit: 'bar', dailySales: 5 },
];

const CUSTOMER_NAMES = [
  'Rahul Sharma', 'Priya Singh', 'Amit Kumar', 'Sunita Devi', 'Raj Patel',
  'Meera Joshi', 'Vijay Gupta', 'Kavita Rao', 'Suresh Nair', 'Asha Reddy',
  'Deepak Verma', 'Pooja Mehta', 'Sanjay Tiwari', 'Rekha Das', 'Arjun Pillai',
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('🌱 Connected to MongoDB. Starting seed...');

  // Clean existing demo data
  await User.deleteOne({ email: 'demo@paytm.com' });
  const existingMerchant = await Merchant.findOne({ paytmMid: 'MID12345678' });
  if (existingMerchant) {
    const mid = existingMerchant._id.toString();
    await Promise.all([
      Transaction.deleteMany({ merchantId: mid }),
      Inventory.deleteMany({ merchantId: mid }),
      KhataBook.deleteMany({ merchantId: mid }),
      Notification.deleteMany({ merchantId: mid }),
      Merchant.deleteOne({ _id: existingMerchant._id }),
    ]);
  }

  // Create demo user
  const user = await User.create({
    name: 'Ramesh Kumar',
    email: 'demo@paytm.com',
    password: 'Demo@1234',
    phone: '9876543210',
    role: 'merchant',
  });

  // Create merchant
  const merchant = await Merchant.create({
    userId: user._id.toString(),
    businessName: 'Ramesh General Store',
    ownerName: 'Ramesh Kumar',
    phone: '9876543210',
    email: 'demo@paytm.com',
    category: 'Grocery',
    city: 'Pune',
    state: 'Maharashtra',
    gstNumber: '27AAAAA0000A1Z5',
    paytmMid: 'MID12345678',
    preferredLanguage: 'hi',
    businessType: 'retail',
    monthlyTarget: 350000,
  });

  await User.findByIdAndUpdate(user._id, { merchantId: merchant._id.toString() });
  const merchantId = merchant._id.toString();
  console.log(`✅ Created merchant: ${merchant.businessName} (${merchantId})`);

  // Generate 6 months of transactions
  const transactions = [];
  const startDate = new Date(Date.now() - 180 * 86400000);

  for (let day = 0; day < 180; day++) {
    const date = new Date(startDate.getTime() + day * 86400000);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isFestival = (date.getMonth() === 9 && date.getDate() >= 20) || // Diwali season
                       (date.getMonth() === 2 && date.getDate() >= 20); // Holi

    const baseCount = isWeekend ? 45 : 28;
    const txnCount = Math.round(baseCount * (isFestival ? 1.8 : 1) * (0.8 + Math.random() * 0.4));

    for (let t = 0; t < txnCount; t++) {
      const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
      const quantity = Math.floor(1 + Math.random() * 5);
      const amount = product.sellingPrice * quantity + Math.floor(Math.random() * 50);
      const type = PAYMENT_TYPES[Math.floor(Math.random() * PAYMENT_TYPES.length)];
      const statusRand = Math.random();
      const status = statusRand > 0.97 ? 'failed' : statusRand > 0.95 ? 'refund' : statusRand > 0.93 ? 'pending' : 'success';

      const txnDate = new Date(date);
      txnDate.setHours(Math.floor(8 + Math.random() * 14), Math.floor(Math.random() * 60));

      transactions.push({
        merchantId,
        amount,
        type,
        status,
        customerName: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
        productName: product.name,
        category: product.category,
        date: txnDate,
        utrNumber: generateUTR(),
      });
    }
  }

  await Transaction.insertMany(transactions);
  console.log(`✅ Created ${transactions.length} transactions`);

  // Create inventory
  const inventoryItems = PRODUCTS.map((p, i) => ({
    merchantId,
    productId: `PROD${i + 1}`,
    productName: p.name,
    currentStock: Math.floor(5 + Math.random() * 95),
    minStockLevel: 10,
    reorderQuantity: 50,
    dailySalesRate: p.dailySales,
    predictedStockoutDays: 0,
    unit: p.unit,
    category: p.category,
  }));

  // Force some critical stock alerts
  inventoryItems[0].currentStock = 6;
  inventoryItems[2].currentStock = 8;
  inventoryItems[5].currentStock = 4;

  for (const item of inventoryItems) {
    item.predictedStockoutDays = item.dailySalesRate > 0
      ? Math.floor(item.currentStock / item.dailySalesRate)
      : 999;
  }

  await Inventory.insertMany(inventoryItems);
  console.log(`✅ Created ${inventoryItems.length} inventory items`);

  // Create khata entries
  const khataEntries = [];
  for (let i = 0; i < 20; i++) {
    khataEntries.push({
      merchantId,
      customerName: CUSTOMER_NAMES[i % CUSTOMER_NAMES.length],
      customerPhone: `98${Math.floor(10000000 + Math.random() * 89999999)}`,
      amount: Math.floor(100 + Math.random() * 2000),
      type: Math.random() > 0.5 ? 'debit' : 'credit',
      description: ['Grocery items', 'Monthly tab', 'Credit purchase', 'Advance'][Math.floor(Math.random() * 4)],
      date: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000),
      isPaid: Math.random() > 0.6,
    });
  }
  await KhataBook.insertMany(khataEntries);
  console.log(`✅ Created ${khataEntries.length} khata entries`);

  // Create notifications
  await Notification.insertMany([
    {
      merchantId,
      type: 'stockout',
      title: 'Low Stock: Milk 500ml',
      message: 'Milk 500ml will run out in 1 day. Order at least 50 packets.',
      priority: 'high',
      read: false,
    },
    {
      merchantId,
      type: 'stockout',
      title: 'Low Stock: Tata Salt',
      message: 'Tata Salt will run out in 2 days. Order at least 30 packs.',
      priority: 'high',
      read: false,
    },
    {
      merchantId,
      type: 'insight',
      title: 'Weekend Sales Boost',
      message: 'Your Sunday sales are 30% higher. Consider extending hours on weekends.',
      priority: 'medium',
      read: false,
    },
    {
      merchantId,
      type: 'loan',
      title: 'Paytm Merchant Loan Available',
      message: 'Based on your 6-month transaction history, you are eligible for a loan up to ₹1,50,000.',
      priority: 'medium',
      read: true,
    },
    {
      merchantId,
      type: 'forecast',
      title: 'Diwali Sales Forecast',
      message: 'AI predicts 40% higher sales next week. Stock up on fast-moving items.',
      priority: 'medium',
      read: false,
    },
  ]);
  console.log('✅ Created notifications');

  console.log('\n🎉 Seed complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Demo credentials:');
  console.log('  Email:    demo@paytm.com');
  console.log('  Password: Demo@1234');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
