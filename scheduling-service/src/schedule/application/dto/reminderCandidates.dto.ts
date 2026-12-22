import { IsISO8601, IsString, MaxLength } from 'class-validator';

export class ReminderCandidatesQuery {
  @IsString()
  @MaxLength(20)
  centerId: string;

  @IsISO8601({ strict: true }, { message: 'fecha debe tener formato AAAA-MM-DD' })
  date: string;
}

export interface AppointmentToRemindDto {
  appointmentId: string;
  patientId: string;
  identifierType: number;
  startsAt: string;
  professional: string;
  specialty: string;
  room: string;
  noShows90d: number;
  noShowRisk: boolean;
}
