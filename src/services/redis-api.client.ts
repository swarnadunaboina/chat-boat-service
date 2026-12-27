import { Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';

export interface PubSubMessage { channel: string; message: string; timestamp: string; }

@Injectable()
export class RedisApiClient {
  private readonly redis: Redis;
  private readonly logger = new Logger(RedisApiClient.name);
  constructor() {
    this.redis = new Redis({ host: process.env.REDIS_HOST || '127.0.0.1', port: Number(process.env.REDIS_PORT || 6379), username: process.env.REDIS_USERNAME || undefined, password: process.env.REDIS_PASSWORD || undefined, tls: process.env.REDIS_TLS === 'true' ? {} : undefined, maxRetriesPerRequest: 2 });
    this.redis.on('error', error => this.logger.warn(`Redis error: ${error.message}`));
  }
  async cacheSet(key: string, value: string, ttl?: number) { if (ttl) await this.redis.set(key, value, 'EX', ttl); else await this.redis.set(key, value); }
  async cacheGet(key: string) { try { return await this.redis.get(key); } catch { return null; } }
  async cacheDel(key: string) { await this.redis.del(key).catch(error => this.warn('cacheDel', error)); }
  async sessionCreate(id: string, data: Record<string, string>, ttl = 3600) { await this.cacheSet(`session:${id}`, JSON.stringify(data), ttl); }
  async sessionGet(id: string) { try { const data = await this.redis.get(`session:${id}`); return data ? JSON.parse(data) : null; } catch { return null; } }
  async sessionUpdate(id: string, data: Record<string, string>) { await this.redis.set(`session:${id}`, JSON.stringify(data), 'KEEPTTL'); }
  async sessionDestroy(id: string) { await this.redis.del(`session:${id}`); }
  async sessionRefresh(id: string, ttl = 3600) { await this.redis.expire(`session:${id}`, ttl); }
  async pubsubPublish(channel: string, message: string, ttl = 7200) { await this.redis.publish(channel, message); await this.redis.lpush(`pubsub:${channel}`, JSON.stringify({ channel, message, timestamp: new Date().toISOString() })); await this.redis.ltrim(`pubsub:${channel}`, 0, 49); await this.redis.expire(`pubsub:${channel}`, ttl); return 0; }
  async pubsubGetMessages(channel: string, limit = 50): Promise<PubSubMessage[]> { const values = await this.redis.lrange(`pubsub:${channel}`, 0, limit - 1); return values.map(value => JSON.parse(value)); }
  async pubsubGetChannels() { const keys = await this.redis.keys('pubsub:*'); return { channels: keys.map(key => key.substring(7)), subscribed: [] }; }
  async pubsubSubscribe(_channel: string) { return; }
  async pubsubUnsubscribe(_channel: string) { return; }
  async pubsubClearChannel(channel: string) { await this.redis.del(`pubsub:${channel}`); }
  private warn(method: string, error: any) { this.logger.warn(`${method} failed: ${error?.message}`); }
}
