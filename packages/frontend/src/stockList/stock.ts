import type { ExpiryStatus } from './styles';
import { StockItem } from './types';

export const STOCK_CATEGORIES = [
  'Especiarias', 'Grãos/Cereais', 'Proteínas',
  'Laticínios', 'Frutas', 'Legumes/Verduras', 'Bebidas',
  'Congelados', 'Enlatados', 'Outros',
];

/** Grupo de quem não tem categoria; vai para o fim da lista */
export const OTHER_CATEGORY = 'Outros';

export const categoryOf = (item: StockItem) => item.category || OTHER_CATEGORY;

export const byCategoryAndName = (a: StockItem, b: StockItem) => {
  const catCmp = categoryOf(a).localeCompare(categoryOf(b), 'pt-BR');
  return catCmp !== 0 ? catCmp : a.name.localeCompare(b.name, 'pt-BR');
};

export function formatDate(iso?: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

export function expiryStatus(iso?: string): ExpiryStatus | null {
  if (!iso) return null;
  const diff = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
  if (diff < 0) return 'expired';
  if (diff <= 7) return 'soon';
  if (diff <= 30) return 'upcoming';
  return 'ok';
}

/** Itens por categoria, em ordem alfabética com "Outros" no fim; a busca filtra pelo nome. */
export function groupByCategory(items: StockItem[], search: string): { category: string; items: StockItem[] }[] {
  const term = search.trim().toLowerCase();
  const filtered = term ? items.filter(i => i.name.toLowerCase().includes(term)) : items;
  const grouped = new Map<string, StockItem[]>();
  for (const item of filtered) {
    const cat = categoryOf(item);
    grouped.set(cat, [...(grouped.get(cat) ?? []), item]);
  }
  return [...grouped.keys()]
    .sort((a, b) => {
      if (a === OTHER_CATEGORY) return 1;
      if (b === OTHER_CATEGORY) return -1;
      return a.localeCompare(b, 'pt-BR');
    })
    .map(category => ({ category, items: grouped.get(category)! }));
}
