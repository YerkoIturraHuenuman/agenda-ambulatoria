import { Injectable } from '@nestjs/common';
import { toLocalDate, toLocalIso } from '@/shared/application/dto/localTime';
import { ClockPort } from '@/shared/application/ports/clock.port';

@Injectable()
export class GetNowUseCase {
  constructor(private readonly clock: ClockPort) {}
  execute(): { now: string; date: string } {
    const now = this.clock.now();
    return { now: toLocalIso(now), date: toLocalDate(now) };
  }
}
