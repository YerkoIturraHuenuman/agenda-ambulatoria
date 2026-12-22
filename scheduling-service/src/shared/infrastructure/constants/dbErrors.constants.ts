export const SQLSTATE = /^[0-9A-Z]{5}$/;

export const PRISMA_TO_SQLSTATE: Record<string, string> = { P2002: '23505', P2003: '23503', P2034: '40001' };
