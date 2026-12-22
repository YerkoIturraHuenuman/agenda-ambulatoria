import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Public } from '../interceptors/guards/public.decorator';
import { DbService } from '../database/prisma/db.service';
import { readAppInfo } from './appInfo';

@Public()
@ApiExcludeController()
@Controller('health')
export class HealthController {
  constructor(private readonly db: DbService) {}

  @Get()
  info() {
    const { name, version } = readAppInfo();
    return { status: 'ok', service: name, version };
  }

  @Get('live')
  live() {
    return { status: 'ok' };
  }

  @Get('ready')
  async ready() {
    if (!(await this.db.ping(1500))) {
      throw new ServiceUnavailableException({ status: 'error', details: { database: { status: 'down' } } });
    }
    return { status: 'ok', details: { database: { status: 'up' } } };
  }
}
