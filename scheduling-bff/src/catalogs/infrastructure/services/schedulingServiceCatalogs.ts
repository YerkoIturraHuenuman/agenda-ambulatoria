import { Inject, Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { SCHEDULING_CLIENT } from '@/shared/infrastructure/constants/http.module.constants';
import { UpstreamClient } from '@/shared/infrastructure/http/upstreamClient';
import { CatalogsServicePort } from '../../domain/ports/catalogsService.port';

@Injectable()
export class CatalogsSchedulingService extends CatalogsServicePort {
  constructor(@Inject(SCHEDULING_CLIENT) private readonly schedule: UpstreamClient) {
    super();
  }
  users() {
    return this.schedule.get<Json[]>('/api/v1/users');
  }
  centers() {
    return this.schedule.get<Json[]>('/api/v1/catalogs/centers');
  }
  specialties() {
    return this.schedule.get<Json[]>('/api/v1/catalogs/specialties');
  }
  now() {
    return this.schedule.get<{ now: string; date: string }>('/api/v1/catalogs/now');
  }
}
