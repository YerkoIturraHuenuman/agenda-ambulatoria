import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { DomainExceptionFilter } from '../interceptors/filters/domainException.filter';
import { createValidationPipe } from '../interceptors/pipes/validation.pipe';
import { requestContextMiddleware } from '../interceptors/middlewares/requestContext.middleware';
import { readAppInfo } from './appInfo';
import { Env } from './env';

export function configureApp(app: INestApplication, options: { swagger?: boolean } = {}): void {
  const config = app.get(ConfigService<Env, true>);

  try {
    app.useLogger(app.get(Logger));
  } catch {
  }
  app.getHttpAdapter().getInstance().set('trust proxy', 1);
  app.use(requestContextMiddleware);
  app.use(helmet());
  app.enableCors({
    origin: config.get('CORS_ORIGINS', { infer: true }).split(',').map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    exposedHeaders: ['x-request-id'],
  });
  app.setGlobalPrefix('api/v1', { exclude: ['health/live', 'health/ready'] });
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new DomainExceptionFilter());
  app.enableShutdownHooks();

  if (options.swagger) {
    const swagger = new DocumentBuilder()
      .setTitle('scheduling-bff')
      .setDescription('Interface entry point: composes scheduling-service and notifications-service')
      .setVersion(readAppInfo().version)
      .addBearerAuth()
      .build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger));
  }
}
