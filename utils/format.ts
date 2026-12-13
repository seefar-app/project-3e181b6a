import { addDays, format, isSameDay, parseISO } from 'date-fns';
import { fr, enUS, arDZ } from 'date-fns/locale';
import type { Lang } from '@/types';

const locales = { fr, en: enUS, ar: arDZ };

export function formatDZD(amount: number): string {
  const n = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${n} DZD`;
}

export function toISODate(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function nextDays(count: number, from: Date = new Date()): string[] {
  return Array.from({ length: count }, (_, i) => toISODate(addDays(from, i)));
}

export function dayLabel(iso: string, lang: Lang): { dow: string; num: string } {
  const d = parseISO(iso);
  return {
    dow: format(d, 'EEE', { locale: locales[lang] }),
    num: format(d, 'd'),
  };
}

export function longDate(iso: string, lang: Lang): string {
  return format(parseISO(iso), 'EEEE d MMMM', { locale: locales[lang] });
}

export function isToday(iso: string): boolean {
  return isSameDay(parseISO(iso), new Date());
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(min: number): string {
  const h = Math.floor(min / 60)
    .toString()
    .padStart(2, '0');
  const m = (min % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

export function hoursUntil(dateISO: string, startTime: string): number {
  const [h, m] = startTime.split(':').map(Number);
  const target = parseISO(dateISO);
  target.setHours(h, m, 0, 0);
  return (target.getTime() - Date.now()) / 3600000;
}

export function normalizeDzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('213')) return `+${digits}`;
  if (digits.startsWith('0')) return `+213${digits.slice(1)}`;
  return `+213${digits}`;
}

export function isValidDzPhone(raw: string): boolean {
  const p = normalizeDzPhone(raw);
  return /^\+213[567]\d{8}$/.test(p);
}

export function refCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'BC-';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}