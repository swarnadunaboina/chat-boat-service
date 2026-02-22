import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { MongoDbClientService } from '../../services/mongodb-client.service';

@Module({
  controllers: [ChatController],
  providers: [ChatService, MongoDbClientService],
  exports: [ChatService],
})
export class ChatModule {}
