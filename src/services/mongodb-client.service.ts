import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { ChatSession, ChatSessionDocument } from '../models/chat-session.schema';
import { ChatMessage, ChatMessageDocument } from '../models/chat-message.schema';

@Injectable()
export class MongoDbClientService {
  constructor(@InjectModel(ChatSession.name) private readonly sessions: Model<ChatSessionDocument>, @InjectModel(ChatMessage.name) private readonly messages: Model<ChatMessageDocument>) {}
  async createSession(userId: string, userName?: string): Promise<any> { return this.sessions.create({ sessionId: uuidv4(), userId, userName: userName || 'Guest', createdAt: new Date(), updatedAt: new Date(), messages: [] }); }
  async getSession(sessionId: string): Promise<any | null> { return this.sessions.findOne({ sessionId }).lean(); }
  async saveMessage(sessionId: string, userId: string, userName: string | undefined, userMessage: string, botResponse: string): Promise<any> { const message = await this.messages.create({ sessionId, userId, userName, text: userMessage, response: botResponse, timestamp: new Date() }); await this.sessions.updateOne({ sessionId }, { $push: { messages: message.id }, $set: { updatedAt: new Date() } }); return message; }
  async getSessionMessages(sessionId: string): Promise<any[]> { return this.messages.find({ sessionId }).sort({ timestamp: 1 }).lean(); }
  async getUserSessions(userId: string): Promise<any[]> { return this.sessions.find({ userId }).sort({ createdAt: -1 }).lean(); }
  async deleteSession(sessionId: string): Promise<void> { await this.sessions.deleteOne({ sessionId }); await this.messages.deleteMany({ sessionId }); }
  async clearSessionMessages(sessionId: string): Promise<void> { await this.messages.deleteMany({ sessionId }); await this.sessions.updateOne({ sessionId }, { $set: { messages: [], updatedAt: new Date() } }); }
  async getMessageCount(sessionId: string): Promise<number> { return this.messages.countDocuments({ sessionId }); }
}
