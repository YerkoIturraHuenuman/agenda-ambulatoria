import { addDays, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

const toDate = (isoDate: string): Date => parseISO(isoDate);

export const time = (isoDate: string): string => format(toDate(isoDate), 'HH:mm');

export const clockTime = (date: Date): string => format(date, 'HH:mm');

export const clockDate = (date: Date): string => format(date, 'd MMM', { locale: es }).replace('.', '');

export const longDate = (date: string): string => format(toDate(date), 'EEEE d \'de\' MMMM', { locale: es });

export const shortDate = (date: string): string => format(toDate(date), 'd MMM', { locale: es }).replace('.', '');

export const dateTime = (isoDate: string): string => `${shortDate(isoDate)}, ${time(isoDate)}`;

export const dayMonthYear = (date: string): string => format(toDate(date), 'dd-MM-yyyy');

export const shiftDays = (date: string, days: number): string => format(addDays(toDate(date), days), 'yyyy-MM-dd');

export const capitalize = (text: string): string => (text ? text[0].toUpperCase() + text.slice(1) : text);

export const percentage = (amount: number | null | undefined): string =>
  amount === null || amount === undefined ? '—' : `${Math.round(amount * 100)} %`;

export const hours = (amount: number): string => `${amount.toLocaleString('es-CL', { maximumFractionDigits: 1 })} h`;
