import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (date: string | Date, formatStr: string = 'dd MMM yyyy'): string => {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, formatStr, { locale: id });
};

export const formatDateTime = (date: string | Date): string => {
  return formatDate(date, 'dd MMM yyyy HH:mm');
};
