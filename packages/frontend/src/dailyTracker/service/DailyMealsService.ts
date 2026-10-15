import BaseService from '../../service/BaseService';
import { isLocalId, overlayQueue, queueCreate, queueDelete, queuePatch } from '../../app/offline';
import { DailyMealEntry, DaySummary, Period, SuggestionItem } from '../types';

export type DailyMealInput = Omit<DailyMealEntry, '_id'>;

const CACHED = { cache: true };

/** Mesmo alimento, outra célula do Planner (data + período). */
const toCopy = ({ food, nutrients, quantity, source }: DailyMealEntry, date: string, period: Period): DailyMealInput =>
  ({ date, food, nutrients, period, quantity, source });

/**
 * Diário alimentar. É o único domínio com escrita offline: sem rede, criar, editar e
 * remover lançamentos caem na fila local (`app/offline/`) e um lançamento ainda não enviado
 * (id `local-…`) é editado/removido direto na fila, sem ir ao servidor.
 */
class DailyMealsService extends BaseService {
  prefix = 'daily-meals';
  bulkPrefix = `${this.prefix}/bulk`;
  summaryPrefix = `${this.prefix}/summary`;

  deleteEntry(id: string) {
    if (isLocalId(id)) return queueDelete(id);
    return this.remove(id, this.prefix, { fallback: () => queueDelete(id) });
  }

  async load(from: string, to: string) {
    return overlayQueue(await this.search<DailyMealEntry[]>({ from, to }, this.prefix, CACHED));
  }

  loadLastDays(days: number) {
    return this.search<DaySummary[]>({ days: String(days) }, this.summaryPrefix, CACHED);
  }

  loadSummary(from: string, to: string) {
    return this.search<DaySummary[]>({ from, to }, this.summaryPrefix, CACHED);
  }

  /** Move lançamentos para outra data/período (atualiza os documentos, não recria). */
  moveMany(ids: string[], date: string, period: Period) {
    return this.api.patch<DailyMealEntry[]>(this.bulkPrefix, { date, ids, period });
  }

  save(entry: DailyMealInput) {
    return this.post<DailyMealEntry>(entry, this.prefix, { fallback: () => queueCreate(entry) });
  }

  /** Duplica lançamentos em outra data/período. */
  saveCopies(entries: DailyMealEntry[], date: string, period: Period) {
    return this.post<DailyMealEntry[]>({ entries: entries.map(e => toCopy(e, date, period)) }, this.bulkPrefix);
  }

  /** Lança uma opção do autocomplete (favorito, refeição ou receita) numa célula. */
  saveSuggestion(item: SuggestionItem, date: string, period: Period) {
    return this.save({ date, food: item.name, nutrients: item.nutrients, period, quantity: item.quantity, source: item.type });
  }

  /** Devolve a entrada atualizada; na fila, só os campos enviados. */
  updateEntry(id: string, fields: Partial<DailyMealEntry>) {
    if (isLocalId(id)) return queuePatch(id, fields);
    return this.patch<Partial<DailyMealEntry>>(id, fields, this.prefix, { fallback: () => queuePatch(id, fields) });
  }
}

export default new DailyMealsService();
