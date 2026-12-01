import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { cleanupOpenApiDoc, ZodValidationPipe } from 'nestjs-zod';
import { AppModule } from './app.module.js';
import { UnhandledExceptionFilter } from './common/filters/unhandled-exception.filter.js';
import { PerformanceInterceptor } from './common/interceptors/performance.interceptor.js';
import type { Env } from './config/env.schema.js';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  const config = app.get<ConfigService<Env, true>>(ConfigService);
  const nodeEnv = config.get('NODE_ENV', { infer: true });
  const port = config.get('PORT', { infer: true });

  app.setGlobalPrefix('api');

  const swaggerConfig = new DocumentBuilder()
    .setTitle('NestJS Clean Template API')
    .setDescription(
      'Modular Feature-Based NestJS Template with CQRS, MikroORM (defineEntity), and Zod',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('swagger', app, cleanupOpenApiDoc(document));

  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new UnhandledExceptionFilter(nodeEnv === 'production'));
  app.useGlobalInterceptors(new PerformanceInterceptor());

  await app.listen(port);
  logger.log(`Application running on: http://localhost:${port}/api`);
  logger.log(
    `Swagger documentation available at: http://localhost:${port}/swagger`,
  );
}

await bootstrap();
