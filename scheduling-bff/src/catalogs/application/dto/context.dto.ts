import { Json } from '@/shared/application/dto/json';

export interface AppContextDto {
  users: Json[];
  centers: Json[];
  specialties: Json[];
  now: { now: string; date: string };
}
