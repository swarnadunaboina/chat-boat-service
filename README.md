# 🤖 NestJS Chatbot Backend Service

A modern chatbot backend service built with **NestJS** and **TypeScript**, designed to work seamlessly with your Next.js frontend (`my-plateform-portal`).

## 📋 Features

- ✅ RESTful API for chat management
- ✅ Real-time chat sessions
- ✅ User-based chat history
- ✅ CORS enabled for frontend integration
- ✅ TypeScript for type safety
- ✅ Modular architecture
- ✅ Scalable design ready for AI integration

## 📁 Project Structure

```
chat-boat-service/
├── src/
│   ├── modules/
│   │   └── chat/
│   │       ├── dto/
│   │       │   └── chat.dto.ts          # Data Transfer Objects
│   │       ├── chat.controller.ts       # API endpoints
│   │       ├── chat.service.ts          # Business logic
│   │       └── chat.module.ts           # Module definition
│   ├── app.controller.ts                # Main app controller
│   ├── app.module.ts                    # Root module
│   ├── app.service.ts                   # Main app service
│   └── main.ts                          # Application entry point
├── package.json                         # Dependencies
├── tsconfig.json                        # TypeScript config
├── nest-cli.json                        # NestJS CLI config
├── .env                                 # Environment variables
├── .env.example                         # Example env file
└── .gitignore                           # Git ignore rules
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn

### Installation

```bash
# Navigate to project directory
cd D:\ServoraInfoTech\chat-boat-service

# Install dependencies
npm install

# Create .env file (copy from .env.example)
cp .env.example .env
```

### Development

```bash
# Start development server with hot reload
npm run start:dev

# The API will be available at: http://localhost:3001
```

### Production Build

```bash
# Build the project
npm run build

# Start production server
npm run start:prod
```

## 📡 API Endpoints

### Health Check
```
GET /health
```
Response: `{ status: 'ok', timestamp: '2026-02-17T...' }`

### Start Chat Session
```
POST /api/chat/session/start
Content-Type: application/json

{
  "userId": "user123",
  "userName": "John Doe"
}
```

Response:
```json
{
  "sessionId": "uuid",
  "userId": "user123",
  "userName": "John Doe",
  "createdAt": "2026-02-17T...",
  "messages": []
}
```

### Send Chat Message
```
POST /api/chat/message
Content-Type: application/json

{
  "text": "Hello, how can I help?",
  "userId": "user123",
  "sessionId": "uuid" (optional)
}
```

Response:
```json
{
  "id": "message-uuid",
  "text": "Hello, how can I help?",
  "response": "Bot: I'm here to help! How can I assist you?",
  "userId": "user123",
  "sessionId": "uuid",
  "timestamp": "2026-02-17T..."
}
```

### Get Chat Session
```
GET /api/chat/session/:sessionId
```

Response:
```json
{
  "sessionId": "uuid",
  "userId": "user123",
  "userName": "John Doe",
  "createdAt": "2026-02-17T...",
  "messages": [...]
}
```

### Get User Sessions
```
GET /api/chat/sessions/:userId
```

Response: Array of chat sessions

## 🔗 Frontend Integration (Next.js)

### Example Integration with Next.js Frontend

```typescript
// In your Next.js component
const CHAT_API = 'http://localhost:3001/api/chat';

// Start a new chat session
const startSession = async () => {
  const response = await fetch(`${CHAT_API}/session/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: 'user123',
      userName: 'John Doe',
    }),
  });
  return response.json();
};

// Send a message
const sendMessage = async (sessionId, text) => {
  const response = await fetch(`${CHAT_API}/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      userId: 'user123',
      sessionId,
    }),
  });
  return response.json();
};

// Get session history
const getSession = async (sessionId) => {
  const response = await fetch(`${CHAT_API}/session/${sessionId}`);
  return response.json();
};
```

## ⚙️ Configuration

### Update CORS for Production

Edit `src/main.ts` to update CORS origins:

```typescript
app.enableCors({
  origin: ['http://localhost:3000', 'https://your-production-domain.com'],
  credentials: true,
});
```

## 🔧 Scripts

```bash
# Development
npm run start:dev        # Watch mode
npm run start:debug      # Debug mode with watch

# Production
npm run build            # Build TypeScript
npm run start:prod       # Run compiled code

# Code Quality
npm run format           # Format code with Prettier
npm run lint            # Lint with ESLint
```

## 🔮 Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] OpenAI/GPT integration for intelligent responses
- [ ] User authentication & authorization
- [ ] WebSocket support for real-time messaging
- [ ] Message analytics and reporting
- [ ] Rate limiting & API security
- [ ] Docker containerization
- [ ] Automated testing suite

## 🛠️ Technology Stack

- **NestJS** - Progressive Node.js framework
- **TypeScript** - Type-safe JavaScript
- **Express** - HTTP server
- **RxJS** - Reactive programming library
- **UUID** - Unique identifier generation

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | development |
| `PORT` | Server port | 3001 |
| `CORS_ORIGIN` | Frontend origin | http://localhost:3000 |
| `LOG_LEVEL` | Logging level | debug |

## 🚢 Deployment

### Azure App Service
```bash
# Build and deploy to Azure
az webapp up --name chatbot-service --resource-group your-rg --runtime "node|18-lts"
```

### Docker (Future)
```bash
docker build -t chatbot-service .
docker run -p 3001:3001 chatbot-service
```

## 🆘 Troubleshooting

### Port already in use
```bash
# Find and kill process on port 3001
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

### CORS errors
- Ensure frontend URL is in CORS whitelist
- Check `src/main.ts` CORS configuration

### Module not found errors
```bash
# Reinstall dependencies
rm -r node_modules
npm install
```

## 📞 Support

For issues or questions, please check the [NestJS Documentation](https://docs.nestjs.com)

## 📄 License

MIT

---

**Happy Coding! 🚀**

Frontend Repository: `D:\ServoraInfoTech\my-plateform-portal` (Next.js)
