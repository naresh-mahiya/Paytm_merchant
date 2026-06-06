import mongoose, { Schema, Document } from 'mongoose';

export interface IMerchant extends Document {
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
  preferredLanguage: string;
  avatar?: string;
  businessType: string;
  monthlyTarget: number;
}

const MerchantSchema = new Schema<IMerchant>({
  userId: { type: String, required: true, unique: true },
  businessName: { type: String, required: true },
  ownerName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  category: { type: String, default: 'General' },
  city: { type: String, default: 'Mumbai' },
  state: { type: String, default: 'Maharashtra' },
  gstNumber: { type: String },
  paytmMid: { type: String, unique: true },
  preferredLanguage: { type: String, default: 'hi' },
  avatar: { type: String },
  businessType: { type: String, default: 'retail' },
  monthlyTarget: { type: Number, default: 100000 },
}, { timestamps: true });

export default mongoose.model<IMerchant>('Merchant', MerchantSchema);
