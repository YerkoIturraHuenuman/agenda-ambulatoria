'use server';

import { toResult } from '@/utils/action-result';
import type { RecordableResponse } from '../../_types/slots.types';
import { offerSlot, recordResponse } from './slots.service';

export const offerSlotAction = async (token: string | null, slotId: number) => toResult(offerSlot(slotId, token));

export const recordResponseAction = async (token: string | null, offerId: number, response: RecordableResponse) =>
  toResult(recordResponse(offerId, response, token));
