import { NO_SHOWS_THRESHOLD, DAYS_WINDOW } from '../constants/noShowRisk.constants';

export abstract class NoShowRiskRules {
  static isNoShowRisk(noShowsInWindow: number): boolean {
    return noShowsInWindow >= NO_SHOWS_THRESHOLD;
  }

  static riskWindow(referenceDate: Date): { from: string; to: string } {
    const to = referenceDate.toISOString().slice(0, 10);
    const from = new Date(referenceDate.getTime() - DAYS_WINDOW * 86_400_000).toISOString().slice(0, 10);
    return { from, to };
  }
}
