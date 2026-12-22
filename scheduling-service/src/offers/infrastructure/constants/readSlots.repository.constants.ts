import { Prisma } from '@/shared/infrastructure/database/prisma/generated/client';

export const INCLUDE = {
  professional: { select: { name: true } },
  specialty: { select: { name: true } },
  offers: { where: { response: 'pending' }, select: { id: true, patientId: true } },
  _count: { select: { offers: true } },
} satisfies Prisma.SlotInclude;
