export const ROW_INCLUDE = {
  professional: { select: { name: true } },
  specialty: { select: { name: true } },
  clinicConsultation: { select: { name: true } },
  slot: { select: { id: true, status: true } },
} as const;

export const HOUR_MS = 3_600_000;
