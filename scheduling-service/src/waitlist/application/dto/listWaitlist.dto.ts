import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class ListWaitlistQuery {
  @IsString()
  @MaxLength(20)
  centerId: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  specialtyCode?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
}
