import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '@/shared/infrastructure/interceptors/guards/roles.decorator';
import { LostAppointmentsQuery, OffersHistoryQuery, DashboardQuery } from '../../application/dto/dashboard.dto';
import { ListLostAppointmentsUseCase } from '../../application/useCases/listLostAppointments.useCase';
import { ListOffersHistoryUseCase } from '../../application/useCases/listOffersHistory.useCase';
import { GetDashboardSummaryUseCase } from '../../application/useCases/getDashboardSummary.useCase';

@ApiTags('dashboard')
@Roles('manager')
@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly getSummary: GetDashboardSummaryUseCase,
    private readonly listHistory: ListOffersHistoryUseCase,
    private readonly listLost: ListLostAppointmentsUseCase,
  ) {}

  @Get('summary')
  @ApiOperation({ summary: 'Released and recovered slots, offers, hours and reasons for loss in the period' })
  summary(@Query() query: DashboardQuery) {
    return this.getSummary.execute(query);
  }

  @Get('lost')
  @ApiOperation({ summary: 'Appointments behind one reason for lost hours in the period' })
  lost(@Query() query: LostAppointmentsQuery) {
    return this.listLost.execute(query);
  }

  @Get('offers')
  @ApiOperation({ summary: 'Offer history for the period (paginated)' })
  offers(@Query() query: OffersHistoryQuery) {
    return this.listHistory.execute(query);
  }
}
