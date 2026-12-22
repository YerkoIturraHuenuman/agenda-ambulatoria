import type { Confirmation, ConfirmationDialog } from '../_types/slots.types';

export function confirmationDialog(confirmation: Confirmation | null): ConfirmationDialog {
  if (!confirmation) return { title: '', description: '', confirm: '', danger: false };
  if (confirmation.type === 'offer') {
    return {
      title: `¿Ofrecer el cupo a ${confirmation.patientId}?`,
      description: `Quedará registrada la oferta a ${confirmation.patientId} en el historial y no se puede borrar. Si rechaza o no contesta, el cupo pasa a la siguiente persona de la lista.`,
      confirm: 'Sí, ofrecer',
      danger: false,
    };
  }
  const { patientId } = confirmation.offer;
  if (confirmation.response === 'accepted') {
    return {
      title: '¿Confirmar que aceptó?',
      description: `Se agendará a ${patientId} en este horario y el cupo quedará recuperado. No se puede deshacer.`,
      confirm: 'Sí, aceptó',
      danger: false,
    };
  }
  if (confirmation.response === 'rejected') {
    return {
      title: '¿Registrar que rechazó?',
      description: `Se registrará que ${patientId} rechazó la oferta. El cupo pasa a la siguiente persona de la lista. No se puede deshacer.`,
      confirm: 'Sí, rechazó',
      danger: true,
    };
  }
  return {
    title: '¿Registrar que no contestó?',
    description: `Se registrará que ${patientId} no contestó. El cupo pasa a la siguiente persona de la lista. No se puede deshacer.`,
    confirm: 'Sí, no contestó',
    danger: true,
  };
}
