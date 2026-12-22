import { PRIORITY_LABEL } from '../constants/waitlistEntry.constants';
import { WaitlistEntry } from '../entities/waitlistEntry';

export abstract class WaitlistRules {
  static explainPosition(entry: Pick<WaitlistEntry, 'priority' | 'entryDate'>, position: number, totalEligible: number): string {
    const [year, month, day] = entry.entryDate.split('-');
    const from = `${day}-${month}-${year}`;
    const detail =
      position === 1
        ? 'es la primera: mayor prioridad clínica y, a igual prioridad, la más antigua'
        : `va ${position}.º de ${totalEligible} elegibles`;
    return `Prioridad ${PRIORITY_LABEL[entry.priority]}, en espera desde ${from}; ${detail}.`;
  }
}
