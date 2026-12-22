import { Type } from 'class-transformer';
import { IsIn, IsInt, IsISO8601, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class GenerateRemindersBody {
  @IsString()
  @MaxLength(20)
  centerId: string;

  @IsISO8601({ strict: true }, { message: 'fecha debe tener formato AAAA-MM-DD' })
  date: string;
}

export class ListRemindersQuery {
  @IsString()
  @MaxLength(20)
  centerId: string;

  @IsISO8601({ strict: true }, { message: 'fecha debe tener formato AAAA-MM-DD' })
  date: string;

  @IsOptional()
  @IsIn(['pending', 'sent'])
  status?: string;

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
  @Max(200)
  pageSize?: number;
}

export interface GenerateRemindersDto {
  centerId: string;
  date: string;
  candidates: number;
  created: number;
  updated: number;
  skippedBySent: number;
}
