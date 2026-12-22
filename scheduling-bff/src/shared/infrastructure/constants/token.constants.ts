export const JWT_ALGORITHM = 'EdDSA';

export const JWT_TYPE = 'JWT';

export const JWT_ISSUER = 'scheduling-bff';

export const JWT_AUDIENCES = ['scheduling-service', 'notifications-service'];

export const SERVICE_ROLE = 'service';

export const SERVICE_TOKEN_TTL_SECONDS = 60;

export const SERVICE_CLAIMS = { sub: 'scheduling-bff', name: 'scheduling-bff', role: SERVICE_ROLE, centerId: '' };

export const IS_PUBLIC_KEY = 'isPublic';

export const ACTOR_REQUEST_KEY = 'actor';

export const BEARER_PREFIX = 'Bearer ';
