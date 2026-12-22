import { Type } from 'class-transformer';
import { IsIn, IsInt, IsISO8601, IsOptional, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { MAX_SLOTS_PAGE_SIZE } from '../constants/listSlots.constants';

export class ListSlotsQuery {
  @IsString()
  @MaxLength(20)
  centerId: string;

  @IsOptional()
  @IsIn(['open', 'recovered'])
  status?: 'open' | 'recovered';

  @IsOptional()
  @IsString()
  @MaxLength(20)
  professionalId?: string;

  @ValidateIf((query: ListSlotsQuery) => query.date !== undefined || query.hour !== undefined)
  @IsISO8601({ strict: true }, { message: 'fecha debe tener formato AAAA-MM-DD' })
  date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(23)
  hour?: number;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_SLOTS_PAGE_SIZE)
  pageSize?: number;
}
