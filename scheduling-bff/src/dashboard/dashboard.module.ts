import { Module } from '@nestjs/common';
import { QueryDashboardUseCase } from './application/useCases/queryDashboard.useCase';
import { DashboardServicePort } from './domain/ports/dashboardService.port';
import { DashboardController } from './infrastructure/controllers/dashboard.controller';
import { DashboardHttpService } from './infrastructure/services/dashboardHttp.service';

@Module({
  controllers: [DashboardController],
  providers: [QueryDashboardUseCase, { provide: DashboardServicePort, useClass: DashboardHttpService }],
})
export class DashboardModule {}
