import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateChatMessageDto, ChatMessageResponseDto, StartChatSessionDto, ChatSessionDto } from './dto/chat.dto';
import { MongoDbClientService } from '../../services/mongodb-client.service';
import { RedisApiClient } from '../../services/redis-api.client';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  // Simple predefined responses for demo (replace with AI in production)
  private botResponses = [
    'I\'m here to help! How can I assist you?',
    'That\'s an interesting question. Let me help with that.',
    'I understand. Can you provide more details?',
    'Thank you for reaching out. Here\'s what I can do...',
    'I appreciate your input. Here\'s my response...',
  ];

  constructor(
    private mongoDbClient: MongoDbClientService,
    private redisClient: RedisApiClient,
  ) {}

  async startSession(startSessionDto: StartChatSessionDto): Promise<ChatSessionDto> {
    try {
      const session = await this.mongoDbClient.createSession(
        startSessionDto.userId,
        startSessionDto.userName || 'Guest',
      );

      const sessionData: ChatSessionDto = {
        sessionId: session.sessionId,
        userId: session.userId,
        userName: session.userName,
        createdAt: new Date(session.createdAt),
        messages: [],
      };

      // Cache session in Redis for fast reads (TTL 2 hours)
      this.redisClient.sessionCreate(`chat:${session.sessionId}`, {
        sessionId: session.sessionId,
        userId: String(session.userId),
        userName: session.userName || 'Guest',
        createdAt: new Date(session.createdAt).toISOString(),
      }, 7200).catch(err => this.logger.warn(`[startSession] Redis cache failed: ${err?.message}`));

      // Invalidate the sessions-list cache so getAllSessions returns the new session immediately
      this.redisClient.cacheDel(`chat:sessions:${startSessionDto.userId}`)
        .catch(err => this.logger.warn(`[startSession] Cache invalidation failed: ${err?.message}`));

      return sessionData;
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

      // Refresh Redis session TTL and cache the latest message (fire-and-forget)
      this.redisClient.sessionRefresh(`chat:${sessionId}`, 7200)
        .catch(err => this.logger.warn(`[sendMessage] Redis session refresh failed: ${err?.message}`));
      this.redisClient.cacheSet(
        `chat:lastmsg:${sessionId}`,
        JSON.stringify({ text: createMessageDto.text, response: botResponse, timestamp: new Date().toISOString() }),
        7200,
      ).catch(err => this.logger.warn(`[sendMessage] Redis lastmsg cache failed: ${err?.message}`));

      // Invalidate the sessions-list cache so the updated session (with latest message) is
      // returned immediately on the next getAllSessions call instead of stale cached data
      this.redisClient.cacheDel(`chat:sessions:${createMessageDto.userId}`)
        .catch(err => this.logger.warn(`[sendMessage] Sessions cache invalidation failed: ${err?.message}`));

      // Publish to Redis pub/sub channel so other services can receive real-time events
      // The message is also persisted to history list for display via GET /pubsub/messages/:channel
      const pubPayload = JSON.stringify({
        sessionId,
        userId: createMessageDto.userId,
        text: createMessageDto.text,
        response: botResponse,
        timestamp: new Date().toISOString(),
      });
      this.redisClient.pubsubPublish(`chat:messages:${sessionId}`, pubPayload, 7200)
        .then(receivers => this.logger.debug(`[sendMessage] pubsub published to ${receivers} receivers`))
        .catch(err => this.logger.warn(`[sendMessage] pubsub publish failed: ${err?.message}`));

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
      // Try Redis first for fast lookup
      const cached = await this.redisClient.sessionGet(`chat:${sessionId}`);
      if (cached && cached.sessionId) {
        const messages = await this.mongoDbClient.getSessionMessages(sessionId);
        return {
          sessionId: cached.sessionId,
          userId: cached.userId,
          userName: cached.userName,
          createdAt: new Date(cached.createdAt),
          messages: messages as any,
        };
      }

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
      // Try Redis cache first (TTL 5 minutes — shorter since session list changes often)
      const cacheKey = `chat:sessions:${userId}`;
      const cached = await this.redisClient.cacheGet(cacheKey);
      if (cached) {
        this.logger.debug(`[getAllSessions] Cache hit for user ${userId}`);
        return JSON.parse(cached) as ChatSessionDto[];
      }

      const sessions = await this.mongoDbClient.getUserSessions(userId);
      const result = sessions.map((session) => ({
        sessionId: session.sessionId,
        userId: session.userId,
        userName: session.userName,
        createdAt: new Date(session.createdAt),
        messages: [],
      }));

      // Cache the sessions list (fire-and-forget, TTL 5 minutes)
      this.redisClient.cacheSet(cacheKey, JSON.stringify(result), 300)
        .catch(err => this.logger.warn(`[getAllSessions] Redis cache set failed: ${err?.message}`));

      return result;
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
