export function getInitials(fullName: string): string {
  const nameParts = fullName.trim().split(/\s+/).filter(Boolean);
  if (nameParts.length === 0) return '?';
  const firstInitial = nameParts[0][0];
  const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : '';
  return (firstInitial + lastInitial).toUpperCase();
}

const DEFAULT_LOCALE = 'en-GB';

export function formatDate(value: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions): string {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  return formatDate(value, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatTime(value: string | Date | null | undefined): string {
  return formatDate(value, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatRelativeDate(value: string | Date | null | undefined): string {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  const diff = date.getTime() - Date.now();

  const seconds = Math.round(diff / 1000);

  const formatter = new Intl.RelativeTimeFormat(DEFAULT_LOCALE, {
    numeric: 'auto',
  });

  if (Math.abs(seconds) < 60) return formatter.format(seconds, 'second');

  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return formatter.format(minutes, 'minute');

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, 'hour');

  const days = Math.round(hours / 24);
  return formatter.format(days, 'day');
}

export type CurrencyCode = 'USD' | 'KHR';

interface CurrencyOptions {
  currency?: CurrencyCode;
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
}

export function formatCurrency(amount: number | null | undefined, options: CurrencyOptions = {}): string {
  if (amount == null || !Number.isFinite(amount)) return '—';

  const { currency = 'USD', locale = 'en-US', minimumFractionDigits, maximumFractionDigits } = options;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(amount);
}

export function formatBalance(amount: number | null | undefined, currency: CurrencyCode = 'USD'): string {
  return formatCurrency(amount, {
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
