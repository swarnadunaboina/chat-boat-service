import { Controller, Post, Get, Body, Param, HttpException, HttpStatus } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateChatMessageDto, StartChatSessionDto } from './dto/chat.dto';

@Controller('api/chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('session/start')
  async startSession(@Body() startSessionDto: StartChatSessionDto) {
    try {
      return await this.chatService.startSession(startSessionDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('message')
  async sendMessage(@Body() createMessageDto: CreateChatMessageDto) {
    try {
      return await this.chatService.sendMessage(createMessageDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('session/:sessionId')
  async getSession(@Param('sessionId') sessionId: string) {
    try {
      const session = await this.chatService.getSession(sessionId);
      if (!session) {
        throw new HttpException('Session not found', HttpStatus.NOT_FOUND);
      }
      return session;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('sessions/:userId')
  async getUserSessions(@Param('userId') userId: string) {
    try {
      return await this.chatService.getAllSessions(userId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
