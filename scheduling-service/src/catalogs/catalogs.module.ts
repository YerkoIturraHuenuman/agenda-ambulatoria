import { Module } from '@nestjs/common';
import { GetNowUseCase } from './application/useCases/getNow.useCase';
import { ListCentersUseCase } from './application/useCases/listCenters.useCase';
import { ListSpecialtiesUseCase } from './application/useCases/listSpecialties.useCase';
import { CatalogsRepositoryPort } from './domain/ports/catalogsRepository.port';
import { CatalogsController } from './infrastructure/controllers/catalogs.controller';
import { CatalogsRepository } from './infrastructure/repositories/catalogs.repository';

@Module({
  controllers: [CatalogsController],
  providers: [
    ListCentersUseCase,
    ListSpecialtiesUseCase,
    GetNowUseCase,
    { provide: CatalogsRepositoryPort, useClass: CatalogsRepository },
  ],
})
export class CatalogsModule {}
