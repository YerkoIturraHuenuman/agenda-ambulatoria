import { generateKeyPairSync } from 'node:crypto';

export const TEST_DB = `${process.env.DB_NAME_TEST ?? 'schedule_test'}_${Date.now().toString(36)}_${process.pid}`;

export const TEST_KEYS = generateKeyPairSync('ed25519');

export const TEST_ACTORS = {
  secretary: { sub: 'USR-01', name: 'Camila Rojas', role: 'secretary', centerId: 'CEN-01' },
  secondSecretary: { sub: 'USR-02', name: 'Daniela Soto', role: 'secretary', centerId: 'CEN-01' },
  manager: { sub: 'USR-03', name: 'Patricia Vidal', role: 'manager', centerId: 'CEN-01' },
  service: { sub: 'scheduling-bff', name: 'scheduling-bff', role: 'service', centerId: '' },
};

export const TEST_TOKEN_TTL_SECONDS = 600;
