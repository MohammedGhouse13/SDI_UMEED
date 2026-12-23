import type { Appointment } from '@/types/domain';

export function formatDate(iso: string, locale = 'en-IN'): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string, locale = 'en-IN'): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/**
 * Checks whether a candidate appointment slot overlaps an existing active appointment
 * for the same mentor (matches PostgreSQL tstzrange overlap check in book_appointment_safe RPC).
 */
export function hasAppointmentConflict(
  existingAppointments: Appointment[],
  mentorId: string,
  candidateStartIso: string,
  candidateEndIso: string,
  excludeAppointmentId?: string
): boolean {
  const startMs = new Date(candidateStartIso).getTime();
  const endMs = new Date(candidateEndIso).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return true;
  }

  return existingAppointments.some((apt) => {
    if (apt.id === excludeAppointmentId) return false;
    if (apt.mentorId !== mentorId) return false;
    if (!['requested', 'confirmed', 'rescheduled'].includes(apt.status)) return false;

    const existingStart = new Date(apt.scheduledStart).getTime();
    const existingEnd = new Date(apt.scheduledEnd).getTime();
    return startMs < existingEnd && endMs > existingStart;
  });
}

export function exportToCsv(filename: string, rows: Array<Record<string, string | number | boolean | undefined>>): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (value: unknown) => {
    const str = String(value ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
