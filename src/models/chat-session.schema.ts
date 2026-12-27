import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type ChatSessionDocument = HydratedDocument<ChatSession>;
@Schema({ collection: 'chatsessions' })
export class ChatSession {
  @Prop({ type: String, required: true, unique: true }) sessionId: string;
  @Prop({ type: String, required: true }) userId: string;
  @Prop({ type: String }) userName?: string;
  @Prop({ type: Date, default: Date.now }) createdAt: Date;
  @Prop({ type: Date, default: Date.now }) updatedAt: Date;
  @Prop({ type: [String], default: [] }) messages: string[];
}
export const ChatSessionSchema = SchemaFactory.createForClass(ChatSession);
