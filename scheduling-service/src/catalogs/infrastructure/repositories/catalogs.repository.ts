import { Injectable } from '@nestjs/common';
import { DbService } from '@/shared/infrastructure/database/prisma/db.service';
import { Center } from '../../domain/entities/center.entity';
import { Specialty } from '../../domain/entities/specialty.entity';
import { CatalogsRepositoryPort } from '../../domain/ports/catalogsRepository.port';

@Injectable()
export class CatalogsRepository extends CatalogsRepositoryPort {
  constructor(private readonly db: DbService) {
    super();
  }

  async listCenters(): Promise<Center[]> {
    const rows = await this.db.client.center.findMany({
      include: { region: true, commune: true },
      orderBy: { id: 'asc' },
    });
    return rows.map((center) => ({
      id: center.id,
      name: center.name,
      deisCode: center.deisCode,
      regionCode: center.regionCode,
      regionName: center.region.name,
      communeCode: center.communeCode,
      communeName: center.commune.name,
    }));
  }

  async listSpecialties(): Promise<Specialty[]> {
    const rows = await this.db.client.specialty.findMany({
      where: { professionals: { some: {} } },
      orderBy: { name: 'asc' },
    });
    return rows.map((specialty) => ({ code: specialty.code, name: specialty.name }));
  }
}
