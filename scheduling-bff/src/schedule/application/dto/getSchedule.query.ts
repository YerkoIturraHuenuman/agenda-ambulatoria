import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsISO8601, Matches, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

const STATUSES = ['scheduled', 'confirmed', 'arrived', 'attended', 'cancelled', 'no_show'] as const;

export class GetScheduleQuery {
  @IsISO8601({ strict: true }, { message: 'fecha debe tener formato AAAA-MM-DD' })
  date: string;

  @IsString()
  @MaxLength(20)
  centerId: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  professionalId?: string;

  @IsOptional()
  @IsIn(STATUSES as unknown as string[], { message: `estado debe ser uno de: ${STATUSES.join(', ')}` })
  status?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  riskOnly?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(23)
  hour?: number;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  @Matches(/^\d+$/, { message: 'cursor debe ser un número entero' })
  cursor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(24)
  limit?: number;
}
