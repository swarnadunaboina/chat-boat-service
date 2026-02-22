# 🔧 Setup Guide - Chatbot Backend Service

Complete guide for setting up the NestJS Chatbot Backend service alongside your Next.js frontend.

## 📦 Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- npm 9+ (comes with Node.js)
- Git
- Docker & Docker Compose (optional, for containerized development)

## 🚀 Quick Start (5 minutes)

### 1. Install Dependencies

```bash
cd D:\ServoraInfoTech\chat-boat-service
npm install
```

### 2. Start Development Server

```bash
npm run start:dev
```

You should see:
```
🚀 NestJS Chatbot API is running on http://localhost:3001
```

### 3. Verify Installation

Open in your browser:
- Health Check: [http://localhost:3001/health](http://localhost:3001/health)
- Welcome: [http://localhost:3001/](http://localhost:3001/)

---

## 🔗 Integration with Next.js Frontend

### Configure Frontend API Client

In your Next.js project (`my-plateform-portal`), create or update an API client:

**File: `lib/api/chatbot.ts`**

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export interface ChatMessage {
  id: string;
  text: string;
  response: string;
  userId: string;
  sessionId: string;
  timestamp: Date;
}

export interface ChatSession {
  sessionId: string;
  userId: string;
  userName?: string;
  createdAt: Date;
  messages: ChatMessage[];
}

// Start a new chat session
export async function startChatSession(userId: string, userName?: string): Promise<ChatSession> {
  const response = await fetch(`${API_URL}/chat/session/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userId,
      userName,
    }),
  });

  if (!response.ok) throw new Error('Failed to start session');
  return response.json();
}

// Send a message
export async function sendChatMessage(
  text: string,
  userId: string,
  sessionId?: string
): Promise<ChatMessage> {
  const response = await fetch(`${API_URL}/chat/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      userId,
      sessionId,
    }),
  });

  if (!response.ok) throw new Error('Failed to send message');
  return response.json();
}

// Get chat session
export async function getChatSession(sessionId: string): Promise<ChatSession> {
  const response = await fetch(`${API_URL}/chat/session/${sessionId}`);
  if (!response.ok) throw new Error('Failed to fetch session');
  return response.json();
}

// Get all user sessions
export async function getUserSessions(userId: string): Promise<ChatSession[]> {
  const response = await fetch(`${API_URL}/chat/sessions/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch sessions');
  return response.json();
}
```

### Use in React Component

**File: `components/Chat.tsx`**

```typescript
import { useState, useEffect } from 'react';
import { startChatSession, sendChatMessage, ChatSession, ChatMessage } from '@/lib/api/chatbot';

export default function ChatComponent({ userId }: { userId: string }) {
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Initialize chat session
  useEffect(() => {
    const initSession = async () => {
      try {
        const newSession = await startChatSession(userId, 'Guest');
        setSession(newSession);
        setMessages(newSession.messages);
      } catch (error) {
        console.error('Failed to start chat session:', error);
      }
    };

    initSession();
  }, [userId]);

  // Send message handler
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || !session) return;

    setLoading(true);
    try {
      const message = await sendChatMessage(input, userId, session.sessionId);
      setMessages([...messages, message]);
      setInput('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((msg) => (
          <div key={msg.id} className="message">
            <div className="user-message">{msg.text}</div>
            <div className="bot-response">{msg.response}</div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSendMessage} className="input-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={loading}
        />
        <button type="submit" disabled={loading}>
          Send
        </button>
      </form>
    </div>
  );
}
```

---

## 🐳 Docker Development Setup

### Using Docker Compose (Recommended for integrated testing)

```bash
# From the chat-boat-service directory
docker-compose up
```

This will start:
- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:3000 (if included)

### Manual Docker Usage

```bash
# Build image
docker build -t chatbot-backend .

# Run container
docker run -p 3001:3001 \
  -e NODE_ENV=development \
  -e CORS_ORIGIN=http://localhost:3000 \
  chatbot-backend
```

---

## 📋 Development Workflow

### Project Structure

```
chat-boat-service/
├── src/
│   ├── modules/
│   │   └── chat/
│   │       ├── chat.controller.ts       # Route handlers
│   │       ├── chat.service.ts          # Business logic
│   │       ├── chat.module.ts           # Module definition
│   │       └── dto/
│   │           └── chat.dto.ts          # DTOs & interfaces
│   ├── app.module.ts                    # Root module
│   └── main.ts                          # Entry point
├── dist/                                # Compiled output
├── package.json
└── tsconfig.json
```

### Creating New Features

1. **Create a new module** (e.g., for user profiles):

```bash
// Create module structure manually or use generators
mkdir -p src/modules/profile
touch src/modules/profile/profile.{module,controller,service}.ts
touch src/modules/profile/dto/profile.dto.ts
```

2. **Add routing** in your controller
3. **Implement business logic** in the service
4. **Register the module** in `app.module.ts`

### Common Commands

```bash
# Development with auto-reload
npm run start:dev

# Debug mode
npm run start:debug

# Build for production
npm run build

# Start production build
npm run start:prod

# Format code
npm run format

# Lint code
npm run lint
```

---

## 🌍 Environment Configuration

### Development (.env)

```env
NODE_ENV=development
PORT=3001
CORS_ORIGIN=http://localhost:3000
LOG_LEVEL=debug
```

### Production (.env.production)

```env
NODE_ENV=production
PORT=3001
CORS_ORIGIN=https://your-frontend-domain.com
LOG_LEVEL=warn
```

---

## 🔐 CORS Configuration for Production

Update `src/main.ts`:

```typescript
app.enableCors({
  origin: [
    'http://localhost:3000',           // Dev
    'https://your-frontend.com',       // Production
    'https://www.your-frontend.com'    // WWW variant
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

---

## 🚢 Deploying to Azure

### Option 1: Azure Container Instances (ACI)

```bash
# Build and push to Azure Container Registry
az acr build --registry <registry-name> --image chatbot-backend:latest .

# Deploy container
az container create \
  --resource-group <rg-name> \
  --name chatbot-backend \
  --image <registry-name>.azurecr.io/chatbot-backend:latest \
  --ports 3001 \
  --environment-variables \
    NODE_ENV=production \
    PORT=3001 \
    CORS_ORIGIN=https://your-frontend.com
```

### Option 2: Azure App Service

```bash
# Create App Service plan
az appservice plan create \
  --name chatbot-plan \
  --resource-group <rg-name> \
  --sku B1 \
  --is-linux

# Create web app
az webapp create \
  --resource-group <rg-name> \
  --plan chatbot-plan \
  --name chatbot-backend \
  --runtime "node|18-lts"

# Deploy code
az webapp deployment source config-zip \
  --resource-group <rg-name> \
  --name chatbot-backend \
  --src dist.zip
```

---

## 🆘 Troubleshooting

### Port Already in Use

```bash
# Find process using port 3001
netstat -ano | findstr :3001

# Kill the process (replace PID with actual ID)
taskkill /PID <PID> /F
```

### Module Not Found Errors

```bash
# Clean reinstall
rm -r node_modules package-lock.json
npm install
npm run build
```

### CORS Errors

1. Check backend CORS origin matches frontend URL
2. Verify frontend is making requests to `http://localhost:3001`
3. Check browser console for specific CORS errors

### Build Failures

```bash
# Clear build cache
npm run prebuild

# Rebuild
npm run build
```

---

## 📚 Useful Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Express Middleware](https://expressjs.com/en/guide/using-middleware.html)
- [RxJS Documentation](https://rxjs.dev/)

---

## 🤝 Project Structure Summary

| Directory | Purpose |
|-----------|---------|
| `src/` | TypeScript source files |
| `dist/` | Compiled JavaScript output |
| `node_modules/` | Dependencies |
| `src/modules/` | Feature modules |
| `src/modules/chat/` | Chat feature implementation |

---

## 🎯 Next Steps

1. ✅ **Backend setup** - Complete!
2. 🔄 **Integrate with frontend** - Use the API routes above
3. 🔌 **Add database** - Consider MongoDB or PostgreSQL
4. 🤖 **Integrate AI** - Add OpenAI, Google Bard, or other LLM
5. 🧪 **Add tests** - Implement unit and e2e tests
6. 🚀 **Deploy** - Push to Azure or your preferred platform

---

Happy coding! 🚀
