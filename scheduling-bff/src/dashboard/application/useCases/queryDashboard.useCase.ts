import { Injectable } from '@nestjs/common';
import { Json } from '@/shared/application/dto/json';
import { SessionClaims } from '@/shared/application/dto/sessionClaims';
import { ManagerOnlyAccessError } from '../../domain/errors/dashboardErrors';
import { DashboardServicePort } from '../../domain/ports/dashboardService.port';
import { LostAppointmentsQuery, OffersHistoryQuery, DashboardQuery } from '../dto/dashboard.dto';

@Injectable()
export class QueryDashboardUseCase {
  constructor(private readonly dashboard: DashboardServicePort) {}

  summary(actor: SessionClaims, query: DashboardQuery): Promise<Json> {
    this.requireManager(actor);
    return this.dashboard.summary(query);
  }

  lost(actor: SessionClaims, query: LostAppointmentsQuery): Promise<Json> {
    this.requireManager(actor);
    return this.dashboard.lostAppointments(query);
  }

  history(actor: SessionClaims, query: OffersHistoryQuery): Promise<Json> {
    this.requireManager(actor);
    return this.dashboard.offersHistory(query);
  }

  private requireManager(actor: SessionClaims): void {
    if (actor.role !== 'manager') throw new ManagerOnlyAccessError();
  }
}
