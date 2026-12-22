import { PrismaPg } from '@prisma/adapter-pg';
import { validateEnv } from '@/shared/infrastructure/config/env';
import { PrismaClient } from './generated/client';
import { SEEDERS } from '../../constants/seed.constants';

export async function seedAll(prisma: PrismaClient, log: (message: string) => void = console.log): Promise<void> {
  await prisma.$transaction(
    async (transaction) => {
      for (const seeder of SEEDERS) {
        const insertedCount = await seeder.run(transaction);
        log(`seed ${seeder.name}: ${insertedCount} rows`);
      }
    },
    { timeout: 120_000, maxWait: 10_000 },
  );
}

export function createCliPrisma(overrides: Partial<NodeJS.ProcessEnv> = {}): PrismaClient {
  try {
    process.loadEnvFile();
  } catch {
  }
  const env = validateEnv({ ...process.env, ...overrides });
  return new PrismaClient({
    adapter: new PrismaPg({
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      database: env.DB_NAME,
      max: 2,
      ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
    }),
  });
}

async function main(): Promise<void> {
  const prisma = createCliPrisma();
  try {
    await seedAll(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
