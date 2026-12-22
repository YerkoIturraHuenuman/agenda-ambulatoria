import { Type } from 'class-transformer';
import { IsIn, IsInt, IsISO8601, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { LOST_REASONS } from '../../domain/constants/dashboardSummary.entity.constants';
import { DashboardSummary, LostReason } from '../../domain/entities/dashboardSummary.entity';

export class DashboardQuery {
  @IsString()
  @MaxLength(20)
  centerId: string;

  @IsISO8601({ strict: true }, { message: 'desde debe tener formato AAAA-MM-DD' })
  from: string;

  @IsISO8601({ strict: true }, { message: 'hasta debe tener formato AAAA-MM-DD' })
  to: string;
}

export interface LostAppointmentDto {
  id: string;
  patientId: string;
  startsAt: string;
  durationMin: number;
  specialty: string;
  professional: string;
  room: string;
  status: string;
  recoveredBy: string | null;
}

export class PagedDashboardQuery extends DashboardQuery {
  @IsOptional()
  @IsString()
  @MaxLength(60)
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}

export class OffersHistoryQuery extends PagedDashboardQuery {
  @IsOptional()
  @IsIn(['pending', 'accepted', 'rejected', 'no_answer'])
  response?: string;
}

export class LostAppointmentsQuery extends PagedDashboardQuery {
  @IsIn(LOST_REASONS)
  reason: LostReason;
}

export interface DashboardSummaryDto extends DashboardSummary {
  centerId: string;
  period: { from: string; to: string };
  referenceDate: string;
}

export interface OfferHistoryDto {
  id: number;
  slotId: number;
  order: number;
  patientId: string;
  response: string;
  reason: string;
  offeredAt: string;
  offeredBy: { id: string; name: string };
  answeredAt: string | null;
  answeredBy: { id: string; name: string } | null;
  slot: { startsAt: string; room: string; professional: string; specialty: string };
}
