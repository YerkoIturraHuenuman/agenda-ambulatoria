import { toWaitlistEntry } from './mappers/sourceRows.mapper';
import { readCsv } from './readData';
import { Seeder } from './seeder';

export const waitlistSeeder: Seeder = {
  name: 'waitlist',
  async run(transaction) {
    const entries = readCsv('lista_espera.csv').map(toWaitlistEntry);
    for (const entry of entries) {
      const { priority, entryDate, ...key } = entry;
      const data = { priority, entryDate };
      await transaction.waitlist.upsert({
        where: {
          patientId_specialtyCode_centerId: {
            patientId: entry.patientId,
            specialtyCode: entry.specialtyCode,
            centerId: entry.centerId,
          },
        },
        create: { ...key, ...data },
        update: data,
      });
    }
    return entries.length;
  },
};
