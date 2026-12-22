import { Prisma } from '@/shared/infrastructure/database/prisma/generated/client';

export const INCLUDE = { waitlist: { select: { identifierType: true } } } satisfies Prisma.OfferInclude;
