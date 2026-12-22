import type { Prisma } from '@/shared/infrastructure/database/prisma/generated/client';

export const ORDER: Prisma.WaitlistOrderByWithRelationInput[] = [
  { priorityRank: 'asc' },
  { entryDate: 'asc' },
  { patientId: 'asc' },
];
