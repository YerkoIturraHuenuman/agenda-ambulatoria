import type { Prisma } from '../generated/client';

export interface Seeder {
  name: string;
  run(transaction: Prisma.TransactionClient): Promise<number>;
}
