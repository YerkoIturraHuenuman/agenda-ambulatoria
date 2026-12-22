import { headers } from 'next/headers';

export const readClientIp = async () => (await headers()).get('x-forwarded-for')?.split(',').at(-1)?.trim() ?? null;
