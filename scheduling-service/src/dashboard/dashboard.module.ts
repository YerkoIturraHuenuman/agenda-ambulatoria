import { Module } from '@nestjs/common';
import { ListOffersHistoryUseCase } from './application/useCases/listOffersHistory.useCase';
import { ListLostAppointmentsUseCase } from './application/useCases/listLostAppointments.useCase';
import { GetDashboardSummaryUseCase } from './application/useCases/getDashboardSummary.useCase';
import { DashboardQueryPort } from './domain/ports/dashboardQuery.port';
import { DashboardController } from './infrastructure/controllers/dashboard.controller';
import { DashboardQueryRepository } from './infrastructure/repositories/dashboardQuery.repository';

@Module({
  controllers: [DashboardController],
  providers: [
    GetDashboardSummaryUseCase,
    ListOffersHistoryUseCase,
    ListLostAppointmentsUseCase,
    { provide: DashboardQueryPort, useClass: DashboardQueryRepository },
  ],
})
export class DashboardModule {}
