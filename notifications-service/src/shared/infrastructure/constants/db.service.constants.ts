import { AsyncLocalStorage } from 'node:async_hooks';
import type { Prisma } from '../database/prisma/generated/client';

export const transactionStorage = new AsyncLocalStorage<Prisma.TransactionClient>();

export const SERIALIZATION_RETRIES = 6;
