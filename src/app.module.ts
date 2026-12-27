import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ChatModule } from './modules/chat/chat.module';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017', { dbName: process.env.MONGODB_DB || 'microservices_db' }), ChatModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
