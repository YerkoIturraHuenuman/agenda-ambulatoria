import { StatusChange } from '../../domain/entities/statusChange.entity';
import { ChangeStatusBody } from '../dto/changeStatus.dto';

export abstract class StatusChangeMapper {
  static toModel(body: ChangeStatusBody): StatusChange {
    return { to: body.status };
  }
}
