import mongoose, { Schema, Document } from 'mongoose';

export interface ITransaction extends Document {
  merchantId: string;
  amount: number;
  type: 'qr' | 'soundbox' | 'pos' | 'online';
  status: 'success' | 'pending' | 'failed' | 'refund';
  customerId?: string;
  customerName?: string;
  productName?: string;
  category?: string;
  date: Date;
  utrNumber: string;
  settlementDate?: Date;
}

const TransactionSchema = new Schema<ITransaction>({
  merchantId: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['qr', 'soundbox', 'pos', 'online'], default: 'qr' },
  status: { type: String, enum: ['success', 'pending', 'failed', 'refund'], default: 'success' },
  customerId: { type: String },
  customerName: { type: String },
  productName: { type: String },
  category: { type: String },
  date: { type: Date, default: Date.now, index: true },
  utrNumber: { type: String, unique: true },
  settlementDate: { type: Date },
}, { timestamps: true });

TransactionSchema.index({ merchantId: 1, date: -1 });

export default mongoose.model<ITransaction>('Transaction', TransactionSchema);
