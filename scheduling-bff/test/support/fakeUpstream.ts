import { createServer, IncomingMessage, Server } from 'node:http';
import { AddressInfo } from 'node:net';

export interface FakeCall {
  method: string;
  url: string;
  headers: IncomingMessage['headers'];
  body: any;
}
export type FakeReply = { status?: number; body?: unknown; delayMs?: number } | undefined;
export type FakeHandler = (call: FakeCall) => FakeReply;

export async function startFakeUpstream(handler: FakeHandler) {
  const calls: FakeCall[] = [];
  const server: Server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk) => chunks.push(chunk));
    request.on('end', () => {
      const rawBody = Buffer.concat(chunks).toString();
      const call: FakeCall = { method: request.method ?? 'GET', url: request.url ?? '/', headers: request.headers, body: rawBody ? JSON.parse(rawBody) : undefined };
      calls.push(call);
      const reply = handler(call) ?? { status: 404, body: { statusCode: 404, code: 'NO_MOCK', message: `no response for ${call.method} ${call.url}` } };
      setTimeout(() => {
        response.statusCode = reply.status ?? 200;
        response.setHeader('content-type', 'application/json');
        response.end(reply.body === undefined ? '' : JSON.stringify(reply.body));
      }, reply.delayMs ?? 0);
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return {
    url,
    calls,
    close: () => new Promise<void>((resolve) => { server.closeAllConnections(); server.close(() => resolve()); }),
  };
}
