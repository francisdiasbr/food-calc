import { normalizeText as normalize } from '../app/util/text';
import { OTHER_CATEGORY } from './constants';
import { ShoppingItem } from './types';

/** Categoria sugerida pelo nome: a do favorito de mesmo nome, ou de um que contenha (ou esteja contido n)ele. */
export function findCategory(name: string, favMap: Map<string, string>): string {
  const q = normalize(name);
  if (!q) return '';
  if (favMap.has(q)) return favMap.get(q)!;
  for (const [key, cat] of favMap) {
    if (key.includes(q) || q.includes(key)) return cat;
  }
  return '';
}

/** Itens a comprar por categoria, em ordem alfabética das categorias. */
export function groupByCategory(items: ShoppingItem[]): { category: string; items: ShoppingItem[] }[] {
  const grouped = items.reduce<Record<string, ShoppingItem[]>>((acc, item) => {
    const cat = item.category || OTHER_CATEGORY;
    acc[cat] = [...(acc[cat] || []), item];
    return acc;
  }, {});
  return Object.keys(grouped).sort((a, b) => a.localeCompare(b, 'pt-BR')).map(category => ({ category, items: grouped[category] }));
}
