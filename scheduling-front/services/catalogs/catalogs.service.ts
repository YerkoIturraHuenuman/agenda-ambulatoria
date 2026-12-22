import { http } from '../http-client';
import type { AppContext } from '../../types/catalogs.types';

export const getAppContext = (signal?: AbortSignal) => http<AppContext>('/catalogs/context', { signal });
