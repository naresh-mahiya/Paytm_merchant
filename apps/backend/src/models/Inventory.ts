import mongoose, { Schema, Document } from 'mongoose';

export interface IInventory extends Document {
  merchantId: string;
  productId: string;
  productName: string;
  currentStock: number;
  minStockLevel: number;
  reorderQuantity: number;
  dailySalesRate: number;
  predictedStockoutDays: number;
  lastUpdated: Date;
  unit: string;
  category: string;
}

const InventorySchema = new Schema<IInventory>({
  merchantId: { type: String, required: true, index: true },
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  currentStock: { type: Number, required: true, min: 0 },
  minStockLevel: { type: Number, default: 10 },
  reorderQuantity: { type: Number, default: 50 },
  dailySalesRate: { type: Number, default: 0 },
  predictedStockoutDays: { type: Number, default: 999 },
  lastUpdated: { type: Date, default: Date.now },
  unit: { type: String, default: 'piece' },
  category: { type: String, default: 'General' },
}, { timestamps: true });

InventorySchema.pre('save', function () {
  if (this.dailySalesRate > 0) {
    this.predictedStockoutDays = Math.floor(this.currentStock / this.dailySalesRate);
  }
});

export default mongoose.model<IInventory>('Inventory', InventorySchema);
