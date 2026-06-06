import mongoose, { Schema, Document } from 'mongoose';

export interface IKhataEntry extends Document {
  merchantId: string;
  customerName: string;
  customerPhone?: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  date: Date;
  isPaid: boolean;
  paidDate?: Date;
  source: 'manual' | 'ocr';
  imageUrl?: string;
}

const KhataSchema = new Schema<IKhataEntry>({
  merchantId: { type: String, required: true, index: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['credit', 'debit'], required: true },
  description: { type: String, default: '' },
  date: { type: Date, default: Date.now },
  isPaid: { type: Boolean, default: false },
  paidDate: { type: Date },
  source: { type: String, enum: ['manual', 'ocr'], default: 'manual' },
  imageUrl: { type: String },
}, { timestamps: true });

export default mongoose.model<IKhataEntry>('KhataBook', KhataSchema);
