// src/utils/documents.js
import {
  ClipboardCheck,
  Car,
  IdCard,
  ShieldCheck,
  Flame,
  Gauge,
} from 'lucide-react';

export const DOCUMENT_ICONS = {
  vtv: ClipboardCheck,
  taxi_license: Car,
  driver_license: IdCard,
  insurance: ShieldCheck,
  gnc_sticker: Flame,
  hydraulic_test: Gauge,
};

export const PERIOD_TO_MONTHS = {
  mensual: 1,
  bimestral: 2,
  trimestral: 3,
  semestral: 6,
  anual: 12,
  bianual: 24,
  trienal: 36,
  cuatrienal: 48,
  quinquenal: 60,
};

export const PERIOD_LABELS = {
  mensual: 'Mensual',
  bimestral: 'Bimestral',
  trimestral: 'Trimestral',
  semestral: 'Semestral',
  anual: 'Anual',
  bianual: 'Bianual',
  trienal: 'Trienal',
  cuatrienal: 'Cuatrienal',
  quinquenal: 'Quinquenal',
};

export const STATUS_LABELS = {
  vigente: 'Vigente',
  por_vencer: 'Por vencer',
  vencido: 'Vencido',
  archivado: 'Archivado',
};

const dateFmt = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const parseDateSafe = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }
  if (typeof value === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (match) {
      const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      return Number.isNaN(d.getTime()) ? null : d;
    }
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const formatDate = (value) => {
  const d = parseDateSafe(value);
  return d ? dateFmt.format(d) : '—';
};

export const calculateExpiresAt = (issueDate, periodicity) => {
  const months = PERIOD_TO_MONTHS[periodicity];
  if (!months) return null;
  const d = parseDateSafe(issueDate);
  if (!d) return null;

  const targetDay = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const maxDayInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(targetDay, maxDayInMonth));
  return d;
};

export const daysUntil = (expiresAt) => {
  const target = parseDateSafe(expiresAt);
  if (!target) return null;
  const ms = target.getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
};

export const relativeExpiration = (days) => {
  if (days === null || days === undefined || !Number.isFinite(Number(days))) {
    return '';
  }
  const d = Number(days);
  if (d < 0) {
    const abs = Math.abs(d);
    return `Vencido hace ${abs} día${abs === 1 ? '' : 's'}`;
  }
  if (d === 0) return 'Vence hoy';
  if (d === 1) return 'Vence mañana';
  return `Vence en ${d} días`;
};

export const statusColor = (status) => {
  switch (status) {
    case 'vigente':
      return 'var(--accent-green, #4ade80)';
    case 'por_vencer':
      return 'var(--accent-yellow, #fbbf24)';
    case 'vencido':
      return 'var(--accent-red, #f43f5e)';
    default:
      return 'var(--text-muted, #888)';
  }
};