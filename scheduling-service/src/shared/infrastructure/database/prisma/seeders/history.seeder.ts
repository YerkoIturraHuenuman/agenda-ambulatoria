import { toAttendance } from './mappers/sourceRows.mapper';
import { readCsv } from './readData';
import { Seeder } from './seeder';

export const historySeeder: Seeder = {
  name: 'attendance-history',
  async run(transaction) {
    const rows = readCsv('historial_asistencia.csv').map(toAttendance);
    await transaction.attendanceHistory.createMany({ data: rows, skipDuplicates: true });
    return rows.length;
  },
};
