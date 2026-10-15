import { createContext, ReactNode, useCallback, useContext, useMemo } from 'react';
import { useLoadData } from '../app/hooks/useLoadData';
import { withCurrentDv } from '../nutrition/nutrients';
import { useDvMap } from '../profile/ProfileContext';
import { Nutrient } from '../types';
import favoritesService, { ManualFavoriteDraft } from './service/FavoritesService';
import { FavoriteEntry, FavoriteRef, NutritionResult } from './types';

export const favoriteKey = (f: FavoriteRef) => `${f.foodKey}::${f.quantityKey}`;

interface FavoritesContextValue {
  error: string;
  /** Ordenados por nome, com o %VD já renormalizado pelo perfil atual. */
  favorites: FavoriteEntry[];
  loading: boolean;
  /** Põe na lista a foto carregada sob demanda (a listagem não traz `foodImage`). */
  mergeImage: (fav: FavoriteRef, foodImage: string) => void;
  /** Recarrega a lista do servidor (ex.: depois que o backend espelhou uma refeição como favorito). */
  refresh: () => void;
  remove: (fav: FavoriteRef) => Promise<void>;
  saveFromSearch: (result: NutritionResult) => Promise<FavoriteEntry>;
  saveManual: (draft: ManualFavoriteDraft) => Promise<FavoriteEntry>;
  /** Outra quantidade do mesmo alimento: novo registro com os nutrientes escalados. */
  saveWithQuantity: (fav: FavoriteEntry, quantity: string, nutrients: Nutrient[]) => Promise<FavoriteEntry>;
  /** Grava campos no servidor e reflete na lista com a nota recalculada; `local` troca o que entra na lista. */
  update: (fav: FavoriteEntry, fields: Record<string, unknown>, local?: Partial<FavoriteEntry>) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

const byName = (a: FavoriteEntry, b: FavoriteEntry) => a.food.localeCompare(b.food, 'pt-BR');

/**
 * Favoritos do usuário, compartilhados por várias telas (Alimentos, Planner, composições). As ações gravam no
 * servidor e atualizam a lista juntas, como as do ScheduleContext do siga-front — as telas não mexem no estado.
 */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const dvMap = useDvMap();
  const { data: raw, error, loading, retry: refresh, setData: setRaw } = useLoadData({
    initial: [] as FavoriteEntry[],
    loadData: async () => [...await favoritesService.loadAll()].sort(byName),
    loadingErrorMessage: 'Erro ao carregar favoritos.',
  });

  const patchLocal = useCallback((key: string, fields: Partial<FavoriteEntry>) => {
    setRaw(prev => prev.map(f => favoriteKey(f) === key ? { ...f, ...fields } : f));
  }, []);

  const upsertLocal = useCallback((saved: FavoriteEntry) => {
    const key = favoriteKey(saved);
    setRaw(prev => [...prev.filter(f => favoriteKey(f) !== key), saved].sort(byName));
    return saved;
  }, []);

  const actions = useMemo(() => ({
    mergeImage: (fav: FavoriteRef, foodImage: string) => patchLocal(favoriteKey(fav), { foodImage }),
    remove: async (fav: FavoriteRef) => {
      await favoritesService.deleteFavorite(fav);
      const key = favoriteKey(fav);
      setRaw(prev => prev.filter(f => favoriteKey(f) !== key));
    },
    saveFromSearch: async (result: NutritionResult) => upsertLocal(await favoritesService.saveFromSearch(result)),
    saveManual: async (draft: ManualFavoriteDraft) => upsertLocal(await favoritesService.saveManual(draft)),
    saveWithQuantity: async (fav: FavoriteEntry, quantity: string, nutrients: Nutrient[]) =>
      upsertLocal(await favoritesService.saveWithQuantity(fav, quantity, nutrients)),
    update: async (fav: FavoriteEntry, fields: Record<string, unknown>, local?: Partial<FavoriteEntry>) => {
      const score = await favoritesService.updateFields(fav, fields);
      // O backend recalcula a nota quando categoria, nutrientes ou quantidade mudam
      patchLocal(favoriteKey(fav), {
        ...(local ?? (fields as Partial<FavoriteEntry>)),
        nutriScore: score.nutriScore,
        nutriScoreGrade: score.nutriScoreGrade,
      });
    },
  }), [patchLocal, upsertLocal]);

  // Os nutrientes salvos carregam o dv de quando foram gravados — re-normaliza
  // na leitura, para que mudar o perfil repinte os percentuais na hora.
  const favorites = useMemo(
    () => raw.map(f => ({ ...f, nutrients: withCurrentDv(f.nutrients, dvMap) })),
    [raw, dvMap]
  );

  const value = useMemo(
    () => ({ ...actions, error, favorites, loading, refresh }),
    [actions, error, favorites, loading, refresh]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites fora do FavoritesProvider');
  return ctx;
}
