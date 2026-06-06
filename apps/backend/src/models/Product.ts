import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  merchantId: string;
  name: string;
  sku: string;
  category: string;
  buyingPrice: number;
  sellingPrice: number;
  unit: string;
  imageUrl?: string;
}

const ProductSchema = new Schema<IProduct>({
  merchantId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  sku: { type: String, required: true },
  category: { type: String, default: 'General' },
  buyingPrice: { type: Number, required: true },
  sellingPrice: { type: Number, required: true },
  unit: { type: String, default: 'piece' },
  imageUrl: { type: String },
}, { timestamps: true });

export default mongoose.model<IProduct>('Product', ProductSchema);
