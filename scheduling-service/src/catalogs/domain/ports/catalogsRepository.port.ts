import { Center } from '../entities/center.entity';
import { Specialty } from '../entities/specialty.entity';

export abstract class CatalogsRepositoryPort {
  abstract listCenters(): Promise<Center[]>;
  abstract listSpecialties(): Promise<Specialty[]>;
}
