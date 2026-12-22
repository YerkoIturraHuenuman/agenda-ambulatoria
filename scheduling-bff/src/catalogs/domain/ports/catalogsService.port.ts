import { Json } from '@/shared/application/dto/json';

export abstract class CatalogsServicePort {
  abstract users(): Promise<Json[]>;
  abstract centers(): Promise<Json[]>;
  abstract specialties(): Promise<Json[]>;
  abstract now(): Promise<{ now: string; date: string }>;
}
