import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateChatMessageDto, ChatMessageResponseDto, StartChatSessionDto, ChatSessionDto } from './dto/chat.dto';
import { MongoDbClientService } from '../../services/mongodb-client.service';

@Injectable()
export class ChatService {
  // Simple predefined responses for demo (replace with AI in production)
  private botResponses = [
    'I\'m here to help! How can I assist you?',
    'That\'s an interesting question. Let me help with that.',
    'I understand. Can you provide more details?',
    'Thank you for reaching out. Here\'s what I can do...',
    'I appreciate your input. Here\'s my response...',
  ];

  constructor(private mongoDbClient: MongoDbClientService) {}

  async startSession(startSessionDto: StartChatSessionDto): Promise<ChatSessionDto> {
    try {
      const session = await this.mongoDbClient.createSession(
        startSessionDto.userId,
        startSessionDto.userName || 'Guest',
      );

      return {
        sessionId: session.sessionId,
        userId: session.userId,
        userName: session.userName,
        createdAt: new Date(session.createdAt),
        messages: [],
      };
    } catch (error) {
      console.error('Error starting session:', error);
      throw error;
    }
  }

  async sendMessage(createMessageDto: CreateChatMessageDto): Promise<ChatMessageResponseDto> {
    try {
      let sessionId = createMessageDto.sessionId;

      // Create session if not provided
      if (!sessionId) {
        const session = await this.startSession({
          userId: createMessageDto.userId,
        });
        sessionId = session.sessionId;
      }

      // Verify session exists
      const session = await this.mongoDbClient.getSession(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      // Generate bot response (simplified - replace with AI service)
      const botResponse = this.generateBotResponse(createMessageDto.text);

      // Save message to MongoDB
      const savedMessage = await this.mongoDbClient.saveMessage(
        sessionId,
        createMessageDto.userId,
        session.userName,
        createMessageDto.text,
        botResponse,
      );

      return {
        id: savedMessage._id,
        text: savedMessage.text,
        response: savedMessage.response,
        userId: savedMessage.userId,
        sessionId: savedMessage.sessionId,
        timestamp: new Date(savedMessage.timestamp),
      };
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async getSession(sessionId: string): Promise<ChatSessionDto | null> {
    try {
      const session = await this.mongoDbClient.getSession(sessionId);
      if (!session) return null;

      const messages = await this.mongoDbClient.getSessionMessages(sessionId);

      return {
        sessionId: session.sessionId,
        userId: session.userId,
        userName: session.userName,
        createdAt: new Date(session.createdAt),
        messages: messages as any,
      };
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  }

  async getAllSessions(userId: string): Promise<ChatSessionDto[]> {
    try {
      const sessions = await this.mongoDbClient.getUserSessions(userId);
      return sessions.map((session) => ({
        sessionId: session.sessionId,
        userId: session.userId,
        userName: session.userName,
        createdAt: new Date(session.createdAt),
        messages: [],
      }));
    } catch (error) {
      console.error('Error getting sessions:', error);
      return [];
    }
  }

  private generateBotResponse(userMessage: string): string {
    // Simple random response (replace with actual AI logic)
    const randomIndex = Math.floor(Math.random() * this.botResponses.length);
    return `Bot: ${this.botResponses[randomIndex]}`;
  }
}
