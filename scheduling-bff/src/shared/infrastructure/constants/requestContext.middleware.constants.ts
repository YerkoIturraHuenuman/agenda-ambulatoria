import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestContext {
  requestId: string;
  token?: string;
}

export const storage = new AsyncLocalStorage<RequestContext>();
