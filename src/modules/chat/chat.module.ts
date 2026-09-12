import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { MongoDbClientService } from '../../services/mongodb-client.service';
import { RedisApiClient } from '../../services/redis-api.client';

@Module({
  controllers: [ChatController],
  providers: [ChatService, MongoDbClientService, RedisApiClient],
  exports: [ChatService],
})
export class ChatModule {}
