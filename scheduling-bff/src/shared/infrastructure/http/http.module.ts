import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TokenPort } from '../../application/ports/token.port';
import { Env } from '../config/env';
import { UpstreamClient } from './upstreamClient';
import { SCHEDULING_CLIENT, NOTIFICATIONS_CLIENT } from '../constants/http.module.constants';

const create = (service: string, urlKey: 'CORE_SERVICE_URL' | 'NOTIFICATIONS_SERVICE_URL') => ({
  inject: [ConfigService, TokenPort],
  useFactory: (config: ConfigService<Env, true>, tokens: TokenPort) =>
    new UpstreamClient(service, config.get(urlKey, { infer: true }), tokens, {
      timeoutMs: config.get('UPSTREAM_TIMEOUT_MS', { infer: true }),
      retries: config.get('UPSTREAM_RETRIES', { infer: true }),
    }),
});

@Global()
@Module({
  providers: [
    { provide: SCHEDULING_CLIENT, ...create('scheduling-service', 'CORE_SERVICE_URL') },
    { provide: NOTIFICATIONS_CLIENT, ...create('notifications-service', 'NOTIFICATIONS_SERVICE_URL') },
  ],
  exports: [SCHEDULING_CLIENT, NOTIFICATIONS_CLIENT],
})
export class HttpModule {}
