import { N231_CATALOG_FILES } from './constants/sourceValues';
import { toCatalogEntry } from './mappers/sourceRows.mapper';
import { readCsv } from './readData';
import { Seeder } from './seeder';

export const catalogsN231Seeder: Seeder = {
  name: 'catalogs-n231',
  async run(transaction) {
    const read = (file: string) => readCsv(file, ';').map(toCatalogEntry);
    const catalogs = [
      { delegate: transaction.specialty, rows: read(N231_CATALOG_FILES.specialties) },
      { delegate: transaction.clinicConsultation, rows: read(N231_CATALOG_FILES.clinicConsultations) },
      { delegate: transaction.identifierType, rows: read(N231_CATALOG_FILES.identifierTypes) },
      { delegate: transaction.region, rows: read(N231_CATALOG_FILES.regions) },
      { delegate: transaction.commune, rows: read(N231_CATALOG_FILES.communes) },
    ];
    let total = 0;
    for (const { delegate, rows } of catalogs) {
      for (const row of rows) {
        await (delegate as any).upsert({ where: { code: row.code }, create: row, update: { name: row.name } });
      }
      total += rows.length;
    }
    return total;
  },
};
