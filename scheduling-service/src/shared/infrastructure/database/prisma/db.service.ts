import { Injectable } from '@nestjs/common';
import { UnitOfWorkPort } from '@/shared/application/ports/unitOfWork.port';
import { Prisma } from './generated/client';
import { PrismaService } from './prisma.service';
import { transactionStorage, SERIALIZATION_RETRIES } from '../../constants/db.service.constants';

type Client = Prisma.TransactionClient;
const waiting = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms));
const isSerializationConflict = (error: unknown): boolean => (error as { code?: string })?.code === 'P2034';

@Injectable()
export class DbService {
  constructor(private readonly prisma: PrismaService) {}

  get client(): Client {
    return transactionStorage.getStore() ?? this.prisma;
  }

  async inTransaction<T>(work: (transaction: Client) => Promise<T>): Promise<T> {
    const current = transactionStorage.getStore();
    return current ? work(current) : this.prisma.$transaction(work);
  }

  async ping(timeoutMs: number): Promise<boolean> {
    try {
      await Promise.race([
        this.prisma.region.findFirst({ select: { code: true } }),
        new Promise((resolve, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs)),
      ]);
      return true;
    } catch {
      return false;
    }
  }
}

@Injectable()
export class PrismaUnitOfWork extends UnitOfWorkPort {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async run<T>(work: () => Promise<T>): Promise<T> {
    if (transactionStorage.getStore()) return work();
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.prisma.$transaction((transaction) => transactionStorage.run(transaction, work), {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          maxWait: 5000,
          timeout: 15000,
        });
      } catch (error) {
        if (!isSerializationConflict(error) || attempt >= SERIALIZATION_RETRIES) throw error;
        await waiting(10 * attempt + Math.floor(Math.random() * 20));
      }
    }
  }
}
