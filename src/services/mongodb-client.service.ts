import { Injectable } from '@nestjs/common';
import axios from 'axios';

interface ChatSession {
  sessionId: string;
  userId: string;
  userName?: string;
  createdAt: Date;
  messages: string[];
}

interface ChatMessage {
  _id: string;
  sessionId: string;
  userId: string;
  userName: string;
  text: string;
  response: string;
  timestamp: Date;
}

@Injectable()
export class MongoDbClientService {
  private mongoDbUrl = process.env.MONGODB_API_URL || 'http://localhost:4000/api';

  // Create a new chat session
  async createSession(userId: string, userName?: string): Promise<ChatSession> {
    try {
      const response = await axios.post(`${this.mongoDbUrl}/chat/session/create`, {
        userId,
        userName,
      });
      return response.data;
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    }
  }

  // Get session by ID
  async getSession(sessionId: string): Promise<ChatSession | null> {
    try {
      const response = await axios.get(`${this.mongoDbUrl}/chat/session/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  }

  // Save a message
  async saveMessage(
    sessionId: string,
    userId: string,
    userName: string | undefined,
    userMessage: string,
    botResponse: string,
  ): Promise<ChatMessage> {
    try {
      const response = await axios.post(`${this.mongoDbUrl}/chat/message/save`, {
        sessionId,
        userId,
        userName,
        userMessage,
        botResponse,
      });
      return response.data;
    } catch (error) {
      console.error('Error saving message:', error);
      throw error;
    }
  }

  // Get all messages for a session
  async getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
    try {
      const response = await axios.get(`${this.mongoDbUrl}/chat/session/${sessionId}/messages`);
      return response.data;
    } catch (error) {
      console.error('Error getting messages:', error);
      return [];
    }
  }

  // Get user's chat sessions
  async getUserSessions(userId: string): Promise<ChatSession[]> {
    try {
      const response = await axios.get(`${this.mongoDbUrl}/chat/user/${userId}/sessions`);
      return response.data;
    } catch (error) {
      console.error('Error getting user sessions:', error);
      return [];
    }
  }

  // Delete a session
  async deleteSession(sessionId: string): Promise<void> {
    try {
      await axios.delete(`${this.mongoDbUrl}/chat/session/${sessionId}`);
    } catch (error) {
      console.error('Error deleting session:', error);
      throw error;
    }
  }

  // Clear all messages in a session
  async clearSessionMessages(sessionId: string): Promise<void> {
    try {
      await axios.delete(`${this.mongoDbUrl}/chat/session/${sessionId}/messages`);
    } catch (error) {
      console.error('Error clearing messages:', error);
      throw error;
    }
  }

  // Get message count for a session
  async getMessageCount(sessionId: string): Promise<number> {
    try {
      const response = await axios.get(`${this.mongoDbUrl}/chat/session/${sessionId}/message-count`);
      return response.data.count;
    } catch (error) {
      console.error('Error getting message count:', error);
      return 0;
    }
  }
}
