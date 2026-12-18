import 'dotenv/config'
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // All routes under /api — matches docs/api-contract.md base URL
  app.setGlobalPrefix('api');

  // Validate every request body against its DTO class
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,              // strip fields not declared on the DTO
      forbidNonWhitelisted: true,   // reject unknown fields with 400
      transform: true,              // coerce query/param strings to numbers/booleans
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Allow the Vue SPA on :5173 to call us
  app.enableCors({ origin: 'http://localhost:5173' });

  // Port 3001 (dev) so json-server can keep 3000 for the M1 frontend
  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();