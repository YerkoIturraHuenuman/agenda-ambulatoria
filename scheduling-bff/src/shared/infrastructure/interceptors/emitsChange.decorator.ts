import { SetMetadata } from '@nestjs/common';
import { ChangeType } from '../../application/dto/changeEvent';
import { EMITS_CHANGE_KEY } from '../constants/events.constants';

export interface EmitsChangeOptions {
  type: ChangeType;
  data: (response: any, request: any) => Record<string, unknown>;
}

export const EmitsChange = (options: EmitsChangeOptions) => SetMetadata(EMITS_CHANGE_KEY, options);
