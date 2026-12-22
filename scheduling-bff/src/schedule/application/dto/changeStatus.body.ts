import { IsIn } from 'class-validator';
import { STATUSES } from '../constants/changeStatus.body.constants';

export class ChangeStatusBody {
  @IsIn(STATUSES, { message: `estado debe ser uno de: ${STATUSES.join(', ')}` })
  status: string;
}
