import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';

export const unitOfWork: UnitOfWorkPort = { run: (work) => work() };
