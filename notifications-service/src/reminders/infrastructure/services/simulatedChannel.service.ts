import { Injectable, Logger } from '@nestjs/common';
import { Reminder } from '../../domain/entities/reminder.entity';
import { ReminderChannelPort } from '../../domain/ports/reminderChannel.port';

@Injectable()
export class SimulatedChannelService extends ReminderChannelPort {
  private readonly logger = new Logger(SimulatedChannelService.name);

  async send(reminder: Reminder): Promise<{ channel: string; reference: string }> {
    const reference = `SIM-${reminder.appointmentId}`;
    this.logger.log({ msg: 'simulated reminder', reference, appointmentId: reminder.appointmentId });
    return { channel: 'simulated', reference };
  }
}
