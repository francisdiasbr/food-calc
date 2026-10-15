import { afterEach, describe, expect, it, vi } from 'vitest';
import { byCategoryAndName, expiryStatus, formatDate, groupByCategory } from '../stock';
import { StockItem } from '../types';

const item = (name: string, category?: string): StockItem => ({ _id: name, category, name, quantity: '1' });

afterEach(() => { vi.useRealTimers(); });

describe('groupByCategory', () => {
  const items = [item('sal'), item('arroz', 'Grãos/Cereais'), item('atum', 'Enlatados')];

  it('põe "Outros" (sem categoria) no fim e as demais em ordem alfabética', () => {
    expect(groupByCategory(items, '').map(g => g.category)).toEqual(['Enlatados', 'Grãos/Cereais', 'Outros']);
  });

  it('filtra pelo nome sem diferenciar maiúsculas', () => {
    expect(groupByCategory(items, '  ARR ')).toEqual([{ category: 'Grãos/Cereais', items: [items[1]] }]);
  });
});

describe('byCategoryAndName', () => {
  it('ordena por categoria e depois por nome', () => {
    const sorted = [item('b', 'X'), item('a', 'X'), item('c', 'A')].sort(byCategoryAndName);
    expect(sorted.map(i => i.name)).toEqual(['c', 'a', 'b']);
  });
});

describe('expiryStatus', () => {
  it('classifica pela distância até a validade', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-10-15T12:00:00Z'));
    expect(expiryStatus(undefined)).toBeNull();
    expect(expiryStatus('2026-10-10')).toBe('expired');
    expect(expiryStatus('2026-10-20')).toBe('soon');
    expect(expiryStatus('2026-11-05')).toBe('upcoming');
    expect(expiryStatus('2027-01-01')).toBe('ok');
  });
});

describe('formatDate', () => {
  it('mostra a data em pt-BR sem deslocar o dia pelo fuso', () => {
    expect(formatDate('2026-10-01')).toBe('01/10/2026');
    expect(formatDate()).toBe('');
  });
});
