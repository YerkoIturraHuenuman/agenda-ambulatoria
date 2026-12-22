import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Public } from '../interceptors/guards/public.decorator';
import { SCHEDULING_CLIENT, NOTIFICATIONS_CLIENT } from '../constants/http.module.constants';
import { UpstreamClient } from '../http/upstreamClient';
import { readAppInfo } from './appInfo';

@Public()
@ApiExcludeController()
@Controller('health')
export class HealthController {
  constructor(
    @Inject(SCHEDULING_CLIENT) private readonly schedule: UpstreamClient,
    @Inject(NOTIFICATIONS_CLIENT) private readonly notifications: UpstreamClient,
  ) {}

  @Get()
  async info() {
    const { name, version } = readAppInfo();
    const [schedule, notifications] = await Promise.all([this.schedule.health(), this.notifications.health()]);
    const services = { 'scheduling-service': schedule, 'notifications-service': notifications };
    const allUp = schedule.status === 'up' && notifications.status === 'up';
    return { status: allUp ? 'ok' : 'degraded', service: name, version, services };
  }

  @Get('live')
  live() {
    return { status: 'ok' };
  }

  @Get('ready')
  async ready() {
    const [schedule, notifications] = await Promise.all([this.schedule.isLive(), this.notifications.isLive()]);
    const detail = { 'scheduling-service': schedule ? 'up' : 'down', 'notifications-service': notifications ? 'up' : 'down' };
    if (!schedule || !notifications) throw new ServiceUnavailableException({ status: 'error', details: detail });
    return { status: 'ok', details: detail };
  }
}
