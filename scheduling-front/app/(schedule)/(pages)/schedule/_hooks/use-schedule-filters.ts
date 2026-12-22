'use client';

import { useState } from 'react';
import type { ActiveFilter } from '@/components/ui/active-filters';
import { STATUS_LABEL } from '@/constants/statuses.constants';
import type { AppointmentStatus } from '@/utils/statuses';
import { ALL_HOURS, ALL_PROFESSIONALS } from '../../../_constants/schedule.constants';
import type { ScheduleProfessional } from '../../../_types/schedule.types';
import { professionalName } from '@/utils/professionals';

export function useScheduleFilters() {
  const [professionalId, setProfessionalId] = useState(ALL_PROFESSIONALS);
  const [status, setStatus] = useState<AppointmentStatus | null>(null);
  const [riskOnly, setRiskOnly] = useState(false);
  const [hour, setHour] = useState(ALL_HOURS);

  const activeFilters = (professionals: ScheduleProfessional[]): ActiveFilter[] => {
    const professional = professionals.find((candidate) => candidate.id === professionalId);
    const professionalLabel = professional ? professionalName(professional.name) : professionalId;
    return [
      ...(professionalId !== ALL_PROFESSIONALS ? [{ key: 'professional', label: professionalLabel, onRemove: () => setProfessionalId(ALL_PROFESSIONALS) }] : []),
      ...(status ? [{ key: 'status', label: STATUS_LABEL[status], onRemove: () => setStatus(null) }] : []),
      ...(riskOnly ? [{ key: 'risk', label: 'Riesgo de inasistencia', onRemove: () => setRiskOnly(false) }] : []),
      ...(hour !== ALL_HOURS ? [{ key: 'hour', label: `Hora ${hour}:00`, onRemove: () => setHour(ALL_HOURS) }] : []),
    ];
  };

  return {
    professionalId,
    setProfessionalId,
    status,
    toggleStatus: (nextStatus: AppointmentStatus) => setStatus((current) => (current === nextStatus ? null : nextStatus)),
    riskOnly,
    toggleRisk: () => setRiskOnly((previous) => !previous),
    hour,
    setHour,
    activeFilters,
  };
}
