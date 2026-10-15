import { beforeEach, describe, expect, it, vi } from 'vitest';
import DailyMealsService from '../DailyMealsService';
import { overlayQueue, queueCreate, queueDelete, queuePatch } from '../../../app/offline';
import { DailyMealEntry } from '../../types';

vi.mock('../../../app/offline', () => ({
  isLocalId: (id: string) => id.startsWith('local-'),
  overlayQueue: vi.fn((entries: unknown[]) => [...entries, { _id: 'local-1' }]),
  queueCreate: vi.fn(), queueDelete: vi.fn(), queuePatch: vi.fn(),
}));

const entry = { _id: 'e1', date: '2026-10-14', food: 'aveia', nutrients: [], period: 'tarde', quantity: '40g', source: 'alimento' } as DailyMealEntry;

beforeEach(() => { vi.clearAllMocks(); });

describe('DailyMealsService', () => {
  it('load busca a semana com cache e sobrepõe a fila offline', async () => {
    const search = vi.spyOn(DailyMealsService, 'search').mockResolvedValue([entry]);
    const result = await DailyMealsService.load('2026-10-08', '2026-10-14');
    expect(search).toHaveBeenCalledWith({ from: '2026-10-08', to: '2026-10-14' }, 'daily-meals', { cache: true });
    expect(overlayQueue).toHaveBeenCalledWith([entry]);
    expect(result).toHaveLength(2);
  });

  it('loadSummary e loadLastDays usam a sub-rota de resumo', () => {
    const search = vi.spyOn(DailyMealsService, 'search').mockResolvedValue([]);
    DailyMealsService.loadSummary('2026-10-01', '2026-10-15');
    DailyMealsService.loadLastDays(7);
    expect(search).toHaveBeenNthCalledWith(1, { from: '2026-10-01', to: '2026-10-15' }, 'daily-meals/summary', { cache: true });
    expect(search).toHaveBeenNthCalledWith(2, { days: '7' }, 'daily-meals/summary', { cache: true });
  });

  it('save declara a fila como fallback sem rede', async () => {
    const post = vi.spyOn(DailyMealsService, 'post').mockResolvedValue(entry);
    const { _id, ...input } = entry;
    await DailyMealsService.save(input);
    const options = post.mock.calls[0][2]!;
    await options.fallback!();
    expect(queueCreate).toHaveBeenCalledWith(input);
  });

  it('saveSuggestion lança a opção do autocomplete na célula', () => {
    const save = vi.spyOn(DailyMealsService, 'save').mockResolvedValue(entry);
    DailyMealsService.saveSuggestion({ id: 'fav-1', name: 'aveia', nutrients: [], quantity: '40g', type: 'alimento' }, '2026-10-15', 'manha');
    expect(save).toHaveBeenCalledWith({ date: '2026-10-15', food: 'aveia', nutrients: [], period: 'manha', quantity: '40g', source: 'alimento' });
  });

  it('saveCopies duplica para outra célula e moveMany atualiza pelos ids', () => {
    const post = vi.spyOn(DailyMealsService, 'post').mockResolvedValue([]);
    const patch = vi.spyOn(DailyMealsService.api, 'patch').mockResolvedValue([]);
    DailyMealsService.saveCopies([entry], '2026-10-15', 'noite');
    DailyMealsService.moveMany(['e1'], '2026-10-15', 'noite');
    expect(post).toHaveBeenCalledWith({ entries: [{ date: '2026-10-15', food: 'aveia', nutrients: [], period: 'noite', quantity: '40g', source: 'alimento' }] }, 'daily-meals/bulk');
    expect(patch).toHaveBeenCalledWith('daily-meals/bulk', { date: '2026-10-15', ids: ['e1'], period: 'noite' });
  });

  it('lançamento ainda não enviado é editado e removido direto na fila', () => {
    const patch = vi.spyOn(DailyMealsService, 'patch');
    const remove = vi.spyOn(DailyMealsService, 'remove');
    DailyMealsService.updateEntry('local-9', { quantity: '2' });
    DailyMealsService.deleteEntry('local-9');
    expect(queuePatch).toHaveBeenCalledWith('local-9', { quantity: '2' });
    expect(queueDelete).toHaveBeenCalledWith('local-9');
    expect(patch).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });
});
