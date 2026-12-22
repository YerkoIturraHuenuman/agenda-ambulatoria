'use server';

import { toResult } from '@/utils/action-result';
import type { AppointmentStatus } from '@/utils/statuses';
import { changeAppointmentStatus } from './schedule.service';

export const changeAppointmentStatusAction = async (token: string | null, appointmentId: string, status: AppointmentStatus) =>
  toResult(changeAppointmentStatus(appointmentId, status, token));
