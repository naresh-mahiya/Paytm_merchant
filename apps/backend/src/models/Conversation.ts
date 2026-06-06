import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage {
  role: 'user' | 'assistant';
  content: string;
  language: string;
  timestamp: Date;
  audioUrl?: string;
}

export interface IConversation extends Document {
  merchantId: string;
  messages: IMessage[];
  sessionId: string;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  language: { type: String, default: 'hi' },
  timestamp: { type: Date, default: Date.now },
  audioUrl: { type: String },
});

const ConversationSchema = new Schema<IConversation>({
  merchantId: { type: String, required: true, index: true },
  messages: [MessageSchema],
  sessionId: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model<IConversation>('Conversation', ConversationSchema);
