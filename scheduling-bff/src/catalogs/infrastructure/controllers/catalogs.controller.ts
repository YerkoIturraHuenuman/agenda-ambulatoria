import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetAppContextUseCase } from '../../application/useCases/getContext.useCase';

@ApiTags('catalogs')
@Controller('catalogs')
export class CatalogsController {
  constructor(private readonly getAppContext: GetAppContextUseCase) {}

  @Get('context')
  @ApiOperation({ summary: 'Users, centers, specialties and center time to start the interface' })
  context() {
    return this.getAppContext.execute();
  }
}
