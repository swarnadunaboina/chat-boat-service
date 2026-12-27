import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type ChatMessageDocument = HydratedDocument<ChatMessage>;
@Schema({ collection: 'chatmessages' })
export class ChatMessage {
  @Prop({ type: String, required: true }) sessionId: string;
  @Prop({ type: String, required: true }) userId: string;
  @Prop({ type: String }) userName?: string;
  @Prop({ type: String, required: true }) text: string;
  @Prop({ type: String, required: true }) response: string;
  @Prop({ type: Date, default: Date.now }) timestamp: Date;
}
export const ChatMessageSchema = SchemaFactory.createForClass(ChatMessage);
