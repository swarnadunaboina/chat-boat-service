import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { MongoDbClientService } from '../../services/mongodb-client.service';
import { RedisApiClient } from '../../services/redis-api.client';
import { MongooseModule } from '@nestjs/mongoose';
import { ChatSession, ChatSessionSchema } from '../../models/chat-session.schema';
import { ChatMessage, ChatMessageSchema } from '../../models/chat-message.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: ChatSession.name, schema: ChatSessionSchema }, { name: ChatMessage.name, schema: ChatMessageSchema }])],
  controllers: [ChatController],
  providers: [ChatService, MongoDbClientService, RedisApiClient],
  exports: [ChatService],
})
export class ChatModule {}
