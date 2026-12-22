import 'reflect-metadata';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './shared/infrastructure/config/configureApp';
import { Env } from './shared/infrastructure/config/env';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService<Env, true>);
  configureApp(app, { swagger: config.get('SWAGGER_ENABLED', { infer: true }) });
  await app.listen(config.get('PORT', { infer: true }), '0.0.0.0');
}

bootstrap();
