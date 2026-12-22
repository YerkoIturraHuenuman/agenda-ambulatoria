import { Global, Module } from '@nestjs/common';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { DbService, PrismaUnitOfWork } from './db.service';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService, DbService, { provide: UnitOfWorkPort, useClass: PrismaUnitOfWork }],
  exports: [DbService, UnitOfWorkPort],
})
export class DatabaseModule {}
