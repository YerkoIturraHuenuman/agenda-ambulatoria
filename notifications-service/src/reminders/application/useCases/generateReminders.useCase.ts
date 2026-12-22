import { Injectable } from '@nestjs/common';
import { ClockPort } from '@/shared/application/ports/clock.port';
import { RemindersRepositoryPort } from '../../domain/ports/remindersRepository.port';
import { GenerateRemindersBody } from '../dto/reminders.dto';
import { NewRemindersMapper } from '../mappers/newReminders.mapper';

@Injectable()
export class GenerateRemindersUseCase {
  constructor(
    private readonly reminders: RemindersRepositoryPort,
    private readonly clock: ClockPort,
  ) {}

  async execute(body: GenerateRemindersBody) {
    const batch = NewRemindersMapper.toModels(body);
    const upserted = await this.reminders.upsertBatch(batch, this.clock.now());
    return { received: batch.length, ...upserted };
  }
}
