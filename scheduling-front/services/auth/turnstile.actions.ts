'use server';

export const readTurnstileSiteKeyAction = async () => process.env.TURNSTILE_SITE_KEY ?? '';
