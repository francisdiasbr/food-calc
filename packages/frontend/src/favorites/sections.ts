import { normalizeText } from '../app/util/text';
import { UNCATEGORIZED } from '../nutrition/categories';
import { CATEGORIES, CATEGORY_GROUPS } from './constants';
import { FavoriteEntry } from './types';

/** Um grupo do menu (Frutas, Vegetais...) com os favoritos de todas as suas subcategorias. */
export interface GroupSection {
  items: FavoriteEntry[];
  label: string;
}

/** Um bloco da lista; `title` é a subcategoria, ou null na busca e nos recentes. */
export interface ListSection {
  items: FavoriteEntry[];
  title: string | null;
}

// Toda subcategoria fora dos grupos conhecidos cai em "Outros" no menu
const GROUP_OF_CATEGORY = new Map(CATEGORY_GROUPS.flatMap(g => g.categories.map(c => [c, g.label] as const)));
const groupOf = (category: string) => GROUP_OF_CATEGORY.get(category) ?? 'Outros';

export const categoryOf = (fav: FavoriteEntry) => fav.category || UNCATEGORIZED;

// Refeições são espelhos das refeições montadas; não aparecem na lista nem no menu
const listable = (favorites: FavoriteEntry[]) => favorites.filter(f => categoryOf(f) !== 'Refeições');

/** Grupos do menu, cada um somando as suas subcategorias; durante a carga mantém os vazios. */
export function buildGroupSections(favorites: FavoriteEntry[], loading: boolean): GroupSection[] {
  const items = listable(favorites);
  return CATEGORY_GROUPS
    .map(g => ({ items: items.filter(f => groupOf(categoryOf(f)) === g.label), label: g.label }))
    .filter(g => loading || g.items.length > 0);
}

/**
 * Blocos da lista. Com busca, um bloco só com os resultados. Com um grupo escolhido, um bloco
 * por subcategoria, na ordem em que aparecem no grupo. Sem grupo, os últimos inseridos — antes
 * caía na maior categoria (Industrializado), que não mostra nada de novo.
 */
export function buildListSections(favorites: FavoriteEntry[], group: GroupSection | null, filterTerm: string): ListSection[] {
  if (filterTerm) return [{ items: listable(favorites).filter(f => normalizeText(f.food).includes(filterTerm)), title: null }];
  if (!group) {
    const recent = [...favorites].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    return [{ items: recent, title: null }];
  }
  const categories = new Set([
    ...(CATEGORY_GROUPS.find(g => g.label === group.label)?.categories ?? []),
    ...group.items.map(categoryOf),
  ]);
  return Array.from(categories)
    .map(cat => ({ items: group.items.filter(f => categoryOf(f) === cat), title: cat }))
    .filter(sec => sec.items.length > 0);
}

/** Opções do menu de categoria: as padrão mais as já usadas, sem Refeições, em ordem alfabética. */
export function allCategories(favorites: FavoriteEntry[]): string[] {
  const used = favorites.map(categoryOf).filter(cat => cat !== 'Refeições');
  return Array.from(new Set([...CATEGORIES, ...used])).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
