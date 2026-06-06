import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  merchantId: string;
  type: 'stockout' | 'anomaly' | 'insight' | 'loan' | 'gst' | 'forecast';
  title: string;
  message: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
  actionUrl?: string;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  merchantId: { type: String, required: true, index: true },
  type: { type: String, enum: ['stockout', 'anomaly', 'insight', 'loan', 'gst', 'forecast'], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  actionUrl: { type: String },
}, { timestamps: true });

export default mongoose.model<INotification>('Notification', NotificationSchema);
