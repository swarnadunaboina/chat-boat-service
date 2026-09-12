// src/services/redis-api.client.ts
//
// Thin HTTP client that calls the central redis-service (port 3005).
// Used to cache chat sessions, conversation context, and pub/sub messaging in Redis.
//
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

export interface PubSubMessage {
  channel: string;
  message: string;
  timestamp: string;
}

@Injectable()
export class RedisApiClient {
  private readonly http: AxiosInstance;
  private readonly logger = new Logger(RedisApiClient.name);

  constructor() {
    const baseURL = process.env.REDIS_SERVICE_URL || 'http://localhost:3005';
    this.http = axios.create({ baseURL, timeout: 5000 });
    this.logger.log(`Redis Service URL: ${baseURL}`);
  }

  // ── Cache ─────────────────────────────────────────────────────────────────

  async cacheSet(key: string, value: string, ttlSeconds?: number): Promise<void> {
    await this.http.post('/cache/set', { key, value, ttlSeconds }).catch(this.warn('cacheSet'));
  }

  async cacheGet(key: string): Promise<string | null> {
    try {
      const res = await this.http.get(`/cache/get/${encodeURIComponent(key)}`);
      return res.data?.value ?? null;
    } catch {
      return null;
    }
  }

  async cacheDel(key: string): Promise<void> {
    await this.http.delete(`/cache/del/${encodeURIComponent(key)}`).catch(this.warn('cacheDel'));
  }

  // ── Session ───────────────────────────────────────────────────────────────

  async sessionCreate(sessionId: string, data: Record<string, string>, ttlSeconds?: number): Promise<void> {
    await this.http.post('/session/create', { sessionId, data, ttlSeconds }).catch(this.warn('sessionCreate'));
  }

  async sessionGet(sessionId: string): Promise<Record<string, string> | null> {
    try {
      const res = await this.http.get(`/session/${encodeURIComponent(sessionId)}`);
      return res.data?.data ?? null;
    } catch {
      return null;
    }
  }

  async sessionUpdate(sessionId: string, data: Record<string, string>): Promise<void> {
    await this.http.post('/session/update', { sessionId, data }).catch(this.warn('sessionUpdate'));
  }

  async sessionDestroy(sessionId: string): Promise<void> {
    await this.http.delete(`/session/${encodeURIComponent(sessionId)}`).catch(this.warn('sessionDestroy'));
  }

  async sessionRefresh(sessionId: string, ttlSeconds?: number): Promise<void> {
    await this.http.post(`/session/${encodeURIComponent(sessionId)}/refresh`, { ttlSeconds }).catch(this.warn('sessionRefresh'));
  }

  // ── Pub / Sub ─────────────────────────────────────────────────────────────

  /**
   * Publish a message to a Redis channel.
   * The message is also persisted to the channel history so it can be retrieved later.
   */
  async pubsubPublish(channel: string, message: string, ttlSeconds?: number): Promise<number> {
    try {
      const res = await this.http.post('/pubsub/publish', { channel, message, ttlSeconds });
      return res.data?.liveReceivers ?? 0;
    } catch (err: any) {
      this.logger.warn(`[RedisApiClient.pubsubPublish] failed: ${err?.message}`);
      return 0;
    }
  }

  /**
   * Retrieve stored message history for a channel (newest first).
   */
  async pubsubGetMessages(channel: string, limit = 50): Promise<PubSubMessage[]> {
    try {
      const res = await this.http.get(`/pubsub/messages/${encodeURIComponent(channel)}`, {
        params: { limit },
      });
      return (res.data?.messages ?? []) as PubSubMessage[];
    } catch (err: any) {
      this.logger.warn(`[RedisApiClient.pubsubGetMessages] failed: ${err?.message}`);
      return [];
    }
  }

  /**
   * List all channels that have stored message history.
   */
  async pubsubGetChannels(): Promise<{ channels: string[]; subscribed: string[] }> {
    try {
      const res = await this.http.get('/pubsub/channels');
      return res.data ?? { channels: [], subscribed: [] };
    } catch (err: any) {
      this.logger.warn(`[RedisApiClient.pubsubGetChannels] failed: ${err?.message}`);
      return { channels: [], subscribed: [] };
    }
  }

  /**
   * Subscribe the redis-service's internal subscriber to a channel.
   * Incoming messages on that channel will automatically be persisted to history.
   */
  async pubsubSubscribe(channel: string): Promise<void> {
    await this.http.post('/pubsub/subscribe', { channel }).catch(this.warn('pubsubSubscribe'));
  }

  /**
   * Unsubscribe from a channel.
   */
  async pubsubUnsubscribe(channel: string): Promise<void> {
    await this.http.delete(`/pubsub/subscribe/${encodeURIComponent(channel)}`).catch(this.warn('pubsubUnsubscribe'));
  }

  /**
   * Clear all stored message history for a channel.
   */
  async pubsubClearChannel(channel: string): Promise<void> {
    await this.http.delete(`/pubsub/channels/${encodeURIComponent(channel)}`).catch(this.warn('pubsubClearChannel'));
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private warn(method: string) {
    return (err: any) =>
      this.logger.warn(`[RedisApiClient.${method}] Redis call failed (non-critical): ${err?.message}`);
  }
}
