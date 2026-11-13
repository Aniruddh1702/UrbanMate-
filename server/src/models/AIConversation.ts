import { Schema, model, Document, Types } from 'mongoose';
import { AIMessageRole, AIToolCall } from '@urbanmate/shared';

export interface IAIMessage {
  role: AIMessageRole;
  content: string;
  toolCalls?: AIToolCall[];
  createdAt: Date;
}

export interface IAIConversation extends Document {
  conversationId: string;
  userId?: Types.ObjectId;
  language: string;
  messages: IAIMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const aiMessageSchema = new Schema<IAIMessage>(
  {
    role: {
      type: String,
      enum: Object.values(AIMessageRole),
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    toolCalls: [
      {
        toolName: { type: String, required: true },
        arguments: { type: Schema.Types.Mixed, default: {} },
        result: { type: Schema.Types.Mixed },
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const aiConversationSchema = new Schema<IAIConversation>(
  {
    conversationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    language: {
      type: String,
      default: 'en',
    },
    messages: [aiMessageSchema],
  },
  {
    timestamps: true,
  }
);

aiConversationSchema.index({ userId: 1, updatedAt: -1 });

export const AIConversation = model<IAIConversation>(
  'AIConversation',
  aiConversationSchema
);

