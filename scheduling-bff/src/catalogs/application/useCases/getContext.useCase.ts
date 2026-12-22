import { Injectable } from '@nestjs/common';
import { CatalogsServicePort } from '../../domain/ports/catalogsService.port';
import { AppContextDto } from '../dto/context.dto';

@Injectable()
export class GetAppContextUseCase {
  constructor(private readonly catalogs: CatalogsServicePort) {}

  async execute(): Promise<AppContextDto> {
    const [users, centers, specialties, now] = await Promise.all([
      this.catalogs.users(),
      this.catalogs.centers(),
      this.catalogs.specialties(),
      this.catalogs.now(),
    ]);
    return { users, centers, specialties, now };
  }
}
