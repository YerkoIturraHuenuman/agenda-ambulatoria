import { Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsIn, IsInt, IsISO8601, IsOptional, IsString, Max, MaxLength, Min,
  ValidateNested,
} from 'class-validator';

export class AppointmentToRemindBody {
  @IsString() @MaxLength(30) appointmentId: string;
  @IsString() @MaxLength(30) patientId: string;
  @IsInt() @Min(1) identifierType: number;
  @IsISO8601() startsAt: string;
  @IsString() @MaxLength(120) professional: string;
  @IsString() @MaxLength(120) specialty: string;
  @IsString() @MaxLength(20) room: string;
  @IsInt() @Min(0) @Max(1000) noShows90d: number;
  @IsBoolean() noShowRisk: boolean;
}

export class GenerateRemindersBody {
  @IsString() @MaxLength(20) centerId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(2000)
  @ValidateNested({ each: true })
  @Type(() => AppointmentToRemindBody)
  appointments: AppointmentToRemindBody[];
}

export class ListRemindersQuery {
  @IsString() @MaxLength(20) centerId: string;
  @IsISO8601({ strict: true }, { message: 'fecha debe tener formato AAAA-MM-DD' }) date: string;

  @IsOptional() @IsIn(['pending', 'sent']) status?: 'pending' | 'sent';

  @IsOptional() @IsString() @MaxLength(60) search?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(200) pageSize?: number;
}

export interface ReminderDto {
  id: number;
  position: number;
  appointmentId: string;
  patientId: string;
  appointmentStartsAt: string;
  professional: string;
  specialty: string;
  room: string;
  noShows90d: number;
  noShowRisk: boolean;
  reason: string;
  status: 'pending' | 'sent';
  channel: string | null;
  sentAt: string | null;
  sentBy: string | null;
}
