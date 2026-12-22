import { Module } from '@nestjs/common';
import { GetAppContextUseCase } from './application/useCases/getContext.useCase';
import { CatalogsServicePort } from './domain/ports/catalogsService.port';
import { CatalogsController } from './infrastructure/controllers/catalogs.controller';
import { CatalogsSchedulingService } from './infrastructure/services/schedulingServiceCatalogs';

@Module({
  controllers: [CatalogsController],
  providers: [GetAppContextUseCase, { provide: CatalogsServicePort, useClass: CatalogsSchedulingService }],
})
export class CatalogsModule {}
