import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { parseLocalDateTime } from '@/shared/application/dto/localTime';
import { Env } from './env';

export class SystemClock extends ClockPort {
  constructor(private readonly timeZone: string) {
    super();
  }
  now(): Date {
    const wall = new Date().toLocaleString('sv-SE', { timeZone: this.timeZone });
    return parseLocalDateTime(wall);
  }
}

export class SimulatedClock extends ClockPort {
  private readonly bootedAt = Date.now();
  constructor(private readonly reference: Date) {
    super();
  }
  now(): Date {
    return new Date(this.reference.getTime() + (Date.now() - this.bootedAt));
  }
}

export const clockProvider: Provider = {
  provide: ClockPort,
  inject: [ConfigService],
  useFactory: (config: ConfigService<Env, true>): ClockPort => {
    const reference = config.get('REFERENCE_NOW', { infer: true });
    return reference
      ? new SimulatedClock(parseLocalDateTime(reference))
      : new SystemClock(config.get('CLINIC_TIMEZONE', { infer: true }));
  },
};
