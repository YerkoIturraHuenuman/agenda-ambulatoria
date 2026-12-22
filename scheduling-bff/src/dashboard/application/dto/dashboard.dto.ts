import { Type } from 'class-transformer';
import { IsIn, IsInt, IsISO8601, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class DashboardQuery {
  @IsString()
  @MaxLength(20)
  centerId: string;

  @IsISO8601({ strict: true }, { message: 'desde debe tener formato AAAA-MM-DD' })
  from: string;

  @IsISO8601({ strict: true }, { message: 'hasta debe tener formato AAAA-MM-DD' })
  to: string;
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
  @IsIn(['no_show', 'late_cancellation', 'cancelled_no_notice_data', 'released_slot_not_recovered', 'recovered_slot'])
  reason: string;
}
