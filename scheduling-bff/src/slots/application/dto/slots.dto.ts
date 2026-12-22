import { Type } from 'class-transformer';
import { IsIn, IsInt, IsISO8601, IsOptional, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';

export class ListSlotsQuery {
  @IsString()
  @MaxLength(20)
  centerId: string;

  @IsOptional()
  @IsIn(['open', 'recovered'])
  status?: string;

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
  order?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(48)
  pageSize?: number;
}

export class CandidatesQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}

export class RecordResponseBody {
  @IsIn(['accepted', 'rejected', 'no_answer'], { message: 'response must be one of: accepted, rejected, no_answer' })
  response: string;
}
