export const PAGE_SIZE = 25;

export const REMINDERS_SEARCH_PLACEHOLDER = 'Buscar por persona, especialidad o profesional';

export const DELIVERY_OPTIONS = [
  { value: 'pending', label: 'Por enviar' },
  { value: 'sent', label: 'Enviado' },
  { value: 'all', label: 'Todos' },
];

export const NO_MATCHES = { title: 'No encontramos recordatorios con esa búsqueda', description: 'Prueba con otro nombre, especialidad o profesional.' };

export const NONE_SENT = { title: 'Todavía no se envía ninguno', description: 'Los recordatorios enviados para esta fecha aparecerán aquí.' };

export const NONE_PENDING = {
  title: 'No hay recordatorios por enviar',
  description: 'Cuando haya citas con inasistencias registradas para esta fecha, aparecerán aquí automáticamente en orden de prioridad.',
};
