import { EventDateFilter } from '../types/EventFilters';

const monthLabels = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function eventMonthLabel(date?: string): string {
  return monthLabels[Number(date?.slice(5, 7)) - 1] ?? '';
}

export function localDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && localDateKey(date) === value;
}

export function matchesEventDate(
  eventDate: string | undefined,
  filter: EventDateFilter | undefined,
  now = new Date(),
): boolean {
  if (!filter) return true;
  if (!eventDate) return false;
  if (typeof filter === 'object') return eventDate === filter.exact;

  const start = new Date(now);
  if (filter === 'Tomorrow') start.setDate(start.getDate() + 1);
  if (filter !== 'This week') return eventDate === localDateKey(start);

  const end = new Date(start);
  end.setDate(end.getDate() + (7 - end.getDay()) % 7);
  return eventDate >= localDateKey(start) && eventDate <= localDateKey(end);
}
