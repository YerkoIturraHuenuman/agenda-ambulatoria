import { catalogsN231Seeder } from '../database/prisma/seeders/catalogsN231.seeder';
import { historySeeder } from '../database/prisma/seeders/history.seeder';
import { professionalsSeeder } from '../database/prisma/seeders/professionals.seeder';
import { scheduleSeeder } from '../database/prisma/seeders/schedule.seeder';
import { usersCentersSeeder } from '../database/prisma/seeders/usersCenters.seeder';
import { waitlistSeeder } from '../database/prisma/seeders/waitlist.seeder';
import { Seeder } from '../database/prisma/seeders/seeder';

export const SEEDERS: Seeder[] = [
  catalogsN231Seeder,
  usersCentersSeeder,
  professionalsSeeder,
  scheduleSeeder,
  historySeeder,
  waitlistSeeder,
];
