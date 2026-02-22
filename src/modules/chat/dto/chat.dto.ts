export class CreateChatMessageDto {
  text: string;
  userId: string;
  sessionId?: string;
}

export class ChatMessageResponseDto {
  id: string;
  text: string;
  response: string;
  userId: string;
  sessionId: string;
  timestamp: Date;
}

export class StartChatSessionDto {
  userId: string;
  userName?: string;
}

export class ChatSessionDto {
  sessionId: string;
  userId: string;
  userName?: string;
  createdAt: Date;
  messages: ChatMessageResponseDto[];
}
