import { parseLocalDateTime } from '@/shared/application/dto/localTime';
import {
  APPOINTMENT_STATUS_BY_SOURCE,
  FINAL_STATUS_BY_SOURCE,
  PRIORITY_BY_SOURCE,
  ROLE_ID_BY_SOURCE,
} from '../constants/sourceValues';

type Row = Record<string, string>;

function translate(map: Record<string, string>, sourceValue: string, field: string): string {
  const mapped = map[sourceValue];
  if (mapped === undefined) throw new Error(`Unknown ${field} in source data: ${sourceValue}`);
  return mapped;
}

function translateId(map: Record<string, number>, sourceValue: string, field: string): number {
  const mapped = map[sourceValue];
  if (mapped === undefined) throw new Error(`Unknown ${field} in source data: ${sourceValue}`);
  return mapped;
}

export function toCatalogEntry(row: Row) {
  return { code: Number(row['Código']), name: row['Valor'] };
}

export function toCenter(row: Row) {
  return {
    id: row.centro_id,
    name: row.nombre,
    deisCode: row.codigo_deis,
    regionCode: Number(row.region_codigo),
    communeCode: Number(row.comuna_codigo),
  };
}

export function toUser(row: { id: string; nombre: string; rol: string; centro_id: string }) {
  return { id: row.id, name: row.nombre, roleId: translateId(ROLE_ID_BY_SOURCE, row.rol, 'role'), centerId: row.centro_id };
}

export function toAppointment(row: Row) {
  return {
    id: row.cita_id,
    professionalId: row.profesional_id,
    specialtyCode: Number(row.especialidad_codigo),
    consultationTypeCode: Number(row.tipo_consulta_codigo),
    patientId: row.paciente_id,
    identifierType: Number(row.tipo_identificador),
    room: row.box,
    startsAt: parseLocalDateTime(row.fecha_hora),
    durationMin: Number(row.duracion_min),
    status: translate(APPOINTMENT_STATUS_BY_SOURCE, row.estado, 'appointment status'),
  };
}

export function toAttendance(row: Row) {
  return {
    patientId: row.paciente_id,
    date: new Date(`${row.fecha}T00:00:00Z`),
    finalStatus: translate(FINAL_STATUS_BY_SOURCE, row.estado_final, 'final status'),
  };
}

export function toWaitlistEntry(row: Row) {
  return {
    patientId: row.paciente_id,
    identifierType: Number(row.tipo_identificador),
    specialtyCode: Number(row.especialidad_codigo),
    centerId: row.centro_id,
    priority: translate(PRIORITY_BY_SOURCE, row.prioridad, 'priority'),
    entryDate: new Date(`${row.fecha_ingreso}T00:00:00Z`),
  };
}
