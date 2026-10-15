import { type Period, type SuggestionItem } from './types';

export const PERIOD_LABELS: Record<Period, string> = {
  almoco: 'Almoço',
  manha: 'Manhã',
  noite: 'Noite',
  tarde: 'Tarde',
};

export const TYPE_LABELS: Record<SuggestionItem['type'], string> = {
  alimento: 'Alimento',
  receita: 'Receita',
  'refeição': 'Refeição',
};

/** Rótulo do `source` de uma entrada do diário; fontes fora da lista aparecem como estão. */
export const typeLabel = (source: string): string =>
  TYPE_LABELS[source as SuggestionItem['type']] ?? source;
