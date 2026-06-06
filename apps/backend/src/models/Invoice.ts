import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoiceItem {
  name: string;
  quantity: number;
  unit: string;
  price: number;
  gstRate: number;
  total: number;
}

export interface IInvoice extends Document {
  merchantId: string;
  vendorName: string;
  invoiceNumber: string;
  date: Date;
  items: IInvoiceItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  imageUrl: string;
  rawText?: string;
  processedAt: Date;
}

const InvoiceItemSchema = new Schema<IInvoiceItem>({
  name: String,
  quantity: Number,
  unit: { type: String, default: 'piece' },
  price: Number,
  gstRate: { type: Number, default: 18 },
  total: Number,
});

const InvoiceSchema = new Schema<IInvoice>({
  merchantId: { type: String, required: true, index: true },
  vendorName: { type: String, default: 'Unknown Vendor' },
  invoiceNumber: { type: String, default: '' },
  date: { type: Date, default: Date.now },
  items: [InvoiceItemSchema],
  subtotal: { type: Number, default: 0 },
  gstAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, default: 0 },
  imageUrl: { type: String, required: true },
  rawText: { type: String },
  processedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model<IInvoice>('Invoice', InvoiceSchema);
