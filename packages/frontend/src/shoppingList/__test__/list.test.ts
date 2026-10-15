import { describe, expect, it } from 'vitest';
import { findCategory, groupByCategory } from '../list';
import { ShoppingItem } from '../types';

describe('findCategory', () => {
  const favMap = new Map([['leite integral', 'Laticínios'], ['banana', 'Frutas Tropicais']]);

  it('acha pelo nome exato, sem acento e maiúsculas', () => {
    expect(findCategory('BANANA', favMap)).toBe('Frutas Tropicais');
  });

  it('acha por trecho do nome nos dois sentidos', () => {
    expect(findCategory('leite', favMap)).toBe('Laticínios');
    expect(findCategory('banana prata', favMap)).toBe('Frutas Tropicais');
  });

  it('devolve vazio sem nome ou sem correspondência', () => {
    expect(findCategory('  ', favMap)).toBe('');
    expect(findCategory('sabão', favMap)).toBe('');
  });
});

describe('groupByCategory', () => {
  const item = (name: string, category: string): ShoppingItem => ({ _id: name, category, checked: false, createdAt: '', name, quantity: '' });

  it('agrupa por categoria em ordem alfabética, com "Outros" para vazias', () => {
    const groups = groupByCategory([item('sabão', ''), item('banana', 'Hortifruti'), item('arroz', 'Grãos')]);
    expect(groups.map(g => g.category)).toEqual(['Grãos', 'Hortifruti', 'Outros']);
  });
});
