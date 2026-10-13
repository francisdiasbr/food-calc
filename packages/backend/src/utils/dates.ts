const pad = (n: number) => String(n).padStart(2, '0');

// "2026-10-13" (data local, sem fuso)
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// "2026-10" — agrupa créditos e notas por mês
export const toMonth = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
