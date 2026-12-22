const LOCAL_BFF_URL = 'http://localhost:3003/api/v1';

const SAME_ORIGIN_BFF_URL = '/api/v1';

export const BASE_URL = process.env.NEXT_PUBLIC_BFF_URL ?? (process.env.NODE_ENV === 'production' ? SAME_ORIGIN_BFF_URL : LOCAL_BFF_URL);

export const SERVER_BFF_URL = process.env.BFF_URL ?? LOCAL_BFF_URL;

export const NETWORK_ERROR_MESSAGE = 'No pudimos conectar. Revisa tu conexión a internet e intenta de nuevo.';
