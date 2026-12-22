import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { MAX_ID } from '../../constants/validation.constants';

@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = Number(value);
    if (!/^\d+$/.test(value) || id > MAX_ID) throw new BadRequestException('El identificador no es válido.');
    return id;
  }
}
