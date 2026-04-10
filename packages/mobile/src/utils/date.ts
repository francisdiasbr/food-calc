export function getTodayDate(): string {
  const d = new Date();
  return toDateStr(d);
}

export function toDateStr(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDate(dateStr: string, days: number): string {
  // Use midday to avoid DST edge cases
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + days);
  return toDateStr(d);
}

export function formatDateLabel(dateStr: string): string {
  const today = getTodayDate();
  const yesterday = shiftDate(today, -1);

  if (dateStr === today) return 'Hoje';
  if (dateStr === yesterday) return 'Ontem';

  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

export function formatDateFull(dateStr: string): string {
  const label = formatDateLabel(dateStr);
  if (label === 'Hoje' || label === 'Ontem') return label;

  const d = new Date(`${dateStr}T12:00:00`);
  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const weekday = weekdays[d.getDay()];
  const [, month, day] = dateStr.split('-');
  return `${weekday}, ${day}/${month}`;
}
