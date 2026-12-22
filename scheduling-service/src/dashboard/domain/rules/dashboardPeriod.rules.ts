import { InvalidPeriodError } from '../errors/invalidPeriod.error';

export abstract class DashboardPeriodRules {
  static assertOrdered(from: string, to: string): void {
    if (from.slice(0, 10) > to.slice(0, 10)) throw new InvalidPeriodError();
  }
}
