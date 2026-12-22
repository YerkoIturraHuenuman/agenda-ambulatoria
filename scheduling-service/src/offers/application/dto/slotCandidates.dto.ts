import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { SlotCandidates } from '../../domain/entities/offerCandidate.entity';
import { SlotDto } from './slot.dto';

export class CandidatesQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}

export interface SlotCandidatesDto extends SlotCandidates {
  slot: SlotDto;
}
