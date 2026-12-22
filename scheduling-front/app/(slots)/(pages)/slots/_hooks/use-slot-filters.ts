'use client';

import { useState } from 'react';
import type { ActiveFilter } from '@/components/ui/active-filters';
import { dayMonthYear } from '@/utils/dates';
import { professionalName } from '@/utils/professionals';
import { ALL_HOURS, ALL_PROFESSIONALS } from '../../../_constants/slots.constants';
import type { SlotOrder, SlotStatusFilter } from '../../../_types/slots.types';

export function useSlotFilters() {
  const [filter, setFilter] = useState<SlotStatusFilter>('open');
  const [professionalId, setProfessionalId] = useState(ALL_PROFESSIONALS);
  const [date, setDate] = useState('');
  const [hour, setHour] = useState(ALL_HOURS);
  const [order, setOrder] = useState<SlotOrder>('asc');

  const clearDate = () => {
    setDate('');
    setHour(ALL_HOURS);
  };

  const activeFilters = (professionals: { id: string; name: string }[]): ActiveFilter[] => {
    const professional = professionals.find((candidate) => candidate.id === professionalId);
    const professionalLabel = professional ? professionalName(professional.name) : professionalId;
    return [
      ...(professionalId !== ALL_PROFESSIONALS ? [{ key: 'professional', label: professionalLabel, onRemove: () => setProfessionalId(ALL_PROFESSIONALS) }] : []),
      ...(date ? [{ key: 'date', label: `Día ${dayMonthYear(date)}`, onRemove: clearDate }] : []),
      ...(date && hour !== ALL_HOURS ? [{ key: 'hour', label: `Hora ${hour.padStart(2, '0')}:00`, onRemove: () => setHour(ALL_HOURS) }] : []),
    ];
  };

  return {
    filter,
    setFilter: (nextFilter: string) => setFilter(nextFilter as SlotStatusFilter),
    professionalId,
    setProfessionalId,
    date,
    setDate: (nextDate: string) => (nextDate ? setDate(nextDate) : clearDate()),
    hour,
    setHour,
    order,
    setOrder: (nextOrder: string) => setOrder(nextOrder as SlotOrder),
    activeFilters,
  };
}
