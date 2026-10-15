import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildTimeline, pastMonths } from '../timeline';
import { CreditEntry, Receipt } from '../types';

const receipt = (id: string, issuedAt: string, total: number, paymentMethod: Receipt['paymentMethod'] = 'va'): Receipt => ({
  _id: id, discount: 0, issuedAt, month: issuedAt.slice(0, 7), number: '', paymentMethod, products: [], series: '',
  store: { address: '', cnpj: '', name: 'LOJA' }, total, url: '',
});
const credit = (id: string, date: string, amount: number): CreditEntry => ({ _id: id, amount, date, description: 'VA', month: date.slice(0, 7) });

afterEach(() => { vi.useRealTimers(); });

describe('buildTimeline', () => {
  const receipts = [receipt('r1', '2026-09-03T12:00:00', 50), receipt('r2', '2026-10-02T12:00:00', 30), receipt('r3', '2026-10-20T12:00:00', 20)];
  const credits = [credit('c1', '2026-10-01T03:00:00', 600)];

  it('ordena meses e semanas do mais recente ao mais antigo', () => {
    const months = buildTimeline(receipts, credits);
    expect(months.map(m => m.month)).toEqual(['2026-10', '2026-09']);
    expect(months[0].weeks.map(w => w.week)).toEqual([3, 1]);
  });

  it('soma só as notas no total da semana e põe o mais recente primeiro', () => {
    const week1 = buildTimeline(receipts, credits)[0].weeks.find(w => w.week === 1)!;
    expect(week1.total).toBe(30);
    expect(week1.events.map(e => e.kind)).toEqual(['receipt', 'credit']);
  });

  it('calcula o saldo do crédito pelo que foi pago com VA depois dele', () => {
    const event = buildTimeline(receipts, credits)[0].weeks.flatMap(w => w.events).find(e => e.kind === 'credit')!;
    expect(event.kind === 'credit' && event.balance).toMatchObject({ remaining: 550, used: 50 });
  });
});

describe('pastMonths', () => {
  it('devolve só os meses anteriores ao atual', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-10-15T12:00:00'));
    expect([...pastMonths([receipt('a', '2026-08-10T12:00:00', 1), receipt('b', '2026-10-01T12:00:00', 1)], [credit('c', '2026-09-01T12:00:00', 1)])].sort())
      .toEqual(['2026-08', '2026-09']);
  });
});
