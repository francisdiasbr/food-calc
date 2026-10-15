import { describe, expect, it } from 'vitest';
import { allCategories, buildGroupSections, buildListSections, categoryOf } from '../sections';
import { FavoriteEntry } from '../types';

const fav = (food: string, category?: string, createdAt = '2026-01-01'): FavoriteEntry =>
  ({ _id: food, category, createdAt, food, foodKey: food, nutrients: [], quantity: '100g', quantityKey: '100g' });

const list = [
  fav('banana', 'Frutas Tropicais', '2026-03-01'),
  fav('laranja', 'Frutas Cítricas', '2026-02-01'),
  fav('frango', 'Carnes', '2026-04-01'),
  fav('almoço', 'Refeições', '2026-05-01'),
  fav('misterioso'),
];

describe('categoryOf', () => {
  it('usa "Não categorizado" quando não há categoria', () => {
    expect(categoryOf(fav('x'))).toBe('Não categorizado');
  });
});

describe('buildGroupSections', () => {
  it('agrupa as subcategorias no grupo do menu e deixa Refeições de fora', () => {
    const groups = buildGroupSections(list, false);
    expect(groups.map(g => g.label)).toEqual(['Frutas', 'Proteínas', 'Outros']);
    expect(groups.find(g => g.label === 'Frutas')!.items.map(f => f.food)).toEqual(['banana', 'laranja']);
    expect(groups.find(g => g.label === 'Outros')!.items.map(f => f.food)).toEqual(['misterioso']);
  });

  it('mantém os grupos vazios durante a carga', () => {
    expect(buildGroupSections([], true)).toHaveLength(7);
  });
});

describe('buildListSections', () => {
  it('com busca, um bloco só com os resultados (sem acento e sem Refeições)', () => {
    expect(buildListSections(list, null, 'a')).toEqual([{ items: [list[0], list[1], list[2]], title: null }]);
  });

  it('sem grupo, os últimos inseridos primeiro', () => {
    const [section] = buildListSections(list, null, '');
    expect(section.items.map(f => f.food)).toEqual(['almoço', 'frango', 'banana', 'laranja', 'misterioso']);
  });

  it('com grupo, um bloco por subcategoria na ordem do grupo', () => {
    const frutas = buildGroupSections(list, false).find(g => g.label === 'Frutas')!;
    expect(buildListSections(list, frutas, '').map(s => s.title)).toEqual(['Frutas Tropicais', 'Frutas Cítricas']);
  });
});

describe('allCategories', () => {
  it('junta as padrão com as usadas, sem Refeições, em ordem alfabética', () => {
    const cats = allCategories([fav('x', 'Minha categoria'), fav('y', 'Refeições')]);
    expect(cats).toContain('Minha categoria');
    expect(cats).not.toContain('Refeições');
    expect([...cats].sort((a, b) => a.localeCompare(b, 'pt-BR'))).toEqual(cats);
  });
});
