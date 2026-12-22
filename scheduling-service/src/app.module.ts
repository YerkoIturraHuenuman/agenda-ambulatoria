import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { randomUUID } from 'node:crypto';
import { LoggerModule } from 'nestjs-pino';
import { ScheduleModule } from './schedule/schedule.module';
import { CatalogsModule } from './catalogs/catalogs.module';
import { WaitlistModule } from './waitlist/waitlist.module';
import { OffersModule } from './offers/offers.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { Env, validateEnv } from './shared/infrastructure/config/env';
import { SecurityModule } from './shared/infrastructure/config/security.module';
import { JwtAuthGuard } from './shared/infrastructure/interceptors/guards/jwtAuth.guard';
import { SharedModule } from './shared/infrastructure/config/shared.module';
import { DatabaseModule } from './shared/infrastructure/database/prisma/database.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    SecurityModule,
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        pinoHttp: {
          level: config.get('LOG_LEVEL', { infer: true }),
          genReqId: (request) => (request.headers['x-request-id'] as string) ?? randomUUID(),
          redact: ['req.headers.authorization', 'req.headers.cookie'],
          serializers: {
            req: (request: { id: string; method: string; url: string }) => ({ id: request.id, method: request.method, url: request.url }),
            res: (response: { statusCode: number }) => ({ statusCode: response.statusCode }),
          },
          autoLogging: false,
        },
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 600 }]),
    DatabaseModule,
    SharedModule,
    CatalogsModule,
    ScheduleModule,
    WaitlistModule,
    OffersModule,
    DashboardModule,
    UsersModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
