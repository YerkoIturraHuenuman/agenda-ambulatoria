export const APPOINTMENT_STATUS_BY_SOURCE: Record<string, string> = {
  agendada: 'scheduled',
  confirmada: 'confirmed',
  llego: 'arrived',
  atendida: 'attended',
  cancelada: 'cancelled',
  no_asistio: 'no_show',
};

export const FINAL_STATUS_BY_SOURCE: Record<string, string> = {
  asistio: 'attended',
  no_asistio: 'no_show',
  cancelada: 'cancelled',
};

export const PRIORITY_BY_SOURCE: Record<string, string> = {
  Alta: 'High',
  Media: 'Medium',
  Baja: 'Low',
};

export const ROLES = [
  { id: 1, name: 'secretary' },
  { id: 2, name: 'manager' },
] as const;

export const ROLE_ID_BY_SOURCE: Record<string, number> = {
  secretaria: 1,
  jefa: 2,
};

export const N231_CATALOG_FILES = {
  specialties: 'codigos_n231/especialidad-subespecialidad_medica_v1.0.0.csv',
  clinicConsultations: 'codigos_n231/consulta_clinica_v1.0.0.csv',
  identifierTypes: 'codigos_n231/tipo_identificador_v1.0.0.csv',
  regions: 'codigos_n231/region_v1.0.0.csv',
  communes: 'codigos_n231/comuna_v1.0.0.csv',
} as const;
