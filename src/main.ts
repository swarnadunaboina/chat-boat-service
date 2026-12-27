import 'dotenv/config'; // load .env before anything else
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for frontend integration
  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',').map((origin) => origin.trim());
  app.enableCors({
    origin: (origin, callback) => !origin || allowedOrigins.includes(origin) ? callback(null, true) : callback(new Error(`CORS blocked: ${origin}`)),
    credentials: true,
  });

  // Global validation pipevscode-file://vscode-app/c:/Users/21h41/AppData/Local/Programs/Microsoft%20VS%20Code/a44adf7f53/resources/app/out/vs/code/electron-browser/workbench/workbench.html
  app.useGlobalPipes(new ValidationPipe());

  const port = process.env.PORT || 3001;
  await app.listen(port, () => {
    console.log('🚀 NestJS Chatbot API is running on http://localhost:3001');
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start application:', err);
  process.exit(1);
});
