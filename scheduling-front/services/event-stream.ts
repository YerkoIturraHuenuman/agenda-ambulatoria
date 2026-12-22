import { CHANGE_EVENT_NAME, EVENTS_PATH } from '../constants/live-changes.constants';
import type { ChangeEvent } from '../utils/live-changes';
import { parseSse } from '../utils/sse';
import { ApiError, resolveUrl } from './http-client';

interface StreamOptions {
  token: string;
  signal: AbortSignal;
  onOpen: () => void;
  onEvent: (event: ChangeEvent) => void;
}

export async function streamEvents({ token, signal, onOpen, onEvent }: StreamOptions): Promise<void> {
  const response = await fetch(resolveUrl(EVENTS_PATH), {
    headers: { accept: 'text/event-stream', authorization: `Bearer ${token}` },
    signal,
  });
  if (response.status === 401) throw new ApiError(401, 'UNAUTHORIZED', '');
  if (!response.ok || !response.body) throw new ApiError(response.status, 'STREAM_UNAVAILABLE', '');

  onOpen();
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { done, value: chunk } = await reader.read();
    if (done) return;
    buffer += decoder.decode(chunk, { stream: true });
    const parsed = parseSse(buffer);
    buffer = parsed.rest;
    for (const message of parsed.messages) {
      if (message.event === CHANGE_EVENT_NAME) onEvent(JSON.parse(message.data) as ChangeEvent);
    }
  }
}
