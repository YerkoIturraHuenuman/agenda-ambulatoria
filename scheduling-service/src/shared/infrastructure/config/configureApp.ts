import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { readAppInfo } from './appInfo';
import { Env } from './env';
import { DomainExceptionFilter } from '../interceptors/filters/domainException.filter';

export function configureApp(app: INestApplication, options: { swagger?: boolean } = {}): void {
  const config = app.get(ConfigService<Env, true>);

  try {
    app.useLogger(app.get(Logger));
  } catch {
  }
  app.use(helmet());
  app.enableCors({
    origin: config.get('CORS_ORIGINS', { infer: true }).split(',').map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  });
  app.setGlobalPrefix('api/v1', { exclude: ['health/live', 'health/ready'] });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new DomainExceptionFilter());
  app.enableShutdownHooks();

  if (options.swagger) {
    const swagger = new DocumentBuilder()
      .setTitle('scheduling-service')
      .setDescription('Outpatient schedule: appointments, slots, waitlist and offers')
      .setVersion(readAppInfo().version)
      .build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swagger));
  }
}
