import { addMinutes } from '@/shared/application/dto/localTime';
import { SlotFilter } from '../../domain/entities/slotFilter.entity';
import { DEFAULT_SLOTS_PAGE_SIZE } from '../constants/listSlots.constants';
import { ListSlotsQuery } from '../dto/listSlots.query';

const DAY_MINUTES = 24 * 60;

export abstract class SlotFilterMapper {
  static toModel(query: ListSlotsQuery, now: Date): SlotFilter {
    const hasHour = query.hour !== undefined;
    const dayStart = query.date ? new Date(`${query.date}T00:00:00Z`) : undefined;
    const startsFrom = dayStart ? addMinutes(dayStart, hasHour ? query.hour! * 60 : 0) : undefined;
    const startsBefore = startsFrom ? addMinutes(startsFrom, hasHour ? 60 : DAY_MINUTES) : undefined;
    const notStarted = query.status === 'open' && (!startsFrom || startsFrom < now);
    return {
      centerId: query.centerId,
      status: query.status,
      professionalId: query.professionalId,
      startsFrom: notStarted ? now : startsFrom,
      startsBefore,
      order: query.order ?? 'asc',
      page: query.page ?? 1,
      pageSize: query.pageSize ?? DEFAULT_SLOTS_PAGE_SIZE,
    };
  }
}
