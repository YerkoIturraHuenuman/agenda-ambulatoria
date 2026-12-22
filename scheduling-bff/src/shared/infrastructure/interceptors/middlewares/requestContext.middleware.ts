import { randomUUID } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { storage } from '../../constants/requestContext.middleware.constants';

export function currentRequestId(): string | undefined {
  return storage.getStore()?.requestId;
}

export function currentToken(): string | undefined {
  return storage.getStore()?.token;
}

export function rememberToken(token: string): void {
  const store = storage.getStore();
  if (store) store.token = token;
}

export function requestContextMiddleware(request: Request, response: Response, next: NextFunction): void {
  const incoming = request.headers['x-request-id'];
  const requestId = typeof incoming === 'string' && incoming.length <= 100 ? incoming : randomUUID();
  request.headers['x-request-id'] = requestId;
  response.setHeader('x-request-id', requestId);
  storage.run({ requestId }, next);
}
