import { createContext, useContext, useCallback, useMemo, ReactNode } from 'react';
import { useLoadData } from '../app/hooks/useLoadData';
import favoritesService from './service/FavoritesService';
import { FavoriteEntry, FavoriteRef } from './types';
import { withCurrentDv } from '../nutrition/nutrients';
import { useDvMap } from '../profile/DvContext';

export const favoriteKey = (f: FavoriteRef) => `${f.foodKey}::${f.quantityKey}`;

interface FavoritesContextValue {
  error: string;
  /** Ordenados por nome, com o %VD já renormalizado pelo perfil atual. */
  favorites: FavoriteEntry[];
  loading: boolean;
  /** Grava campos no servidor e reflete no estado; `local` troca o que entra no estado. */
  patchFavorite: (fav: FavoriteEntry, fields: Record<string, unknown>, local?: Partial<FavoriteEntry>) => Promise<void>;
  patchLocal: (key: string, fields: Partial<FavoriteEntry>) => void;
  /** Recarrega a lista do servidor (ex.: depois que o backend espelhou uma refeição como favorito). */
  refresh: () => void;
  removeLocal: (key: string) => void;
  upsertLocal: (saved: FavoriteEntry) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

const byName = (a: FavoriteEntry, b: FavoriteEntry) => a.food.localeCompare(b.food, 'pt-BR');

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

  const patchFavorite = useCallback(async (fav: FavoriteEntry, fields: Record<string, unknown>, local?: Partial<FavoriteEntry>) => {
    const score = await favoritesService.updateFields(fav, fields);
    // O backend recalcula a nota quando categoria, nutrientes ou quantidade mudam
    patchLocal(favoriteKey(fav), {
      ...(local ?? (fields as Partial<FavoriteEntry>)),
      nutriScore: score.nutriScore,
      nutriScoreGrade: score.nutriScoreGrade,
    });
  }, [patchLocal]);

  const upsertLocal = useCallback((saved: FavoriteEntry) => {
    const key = favoriteKey(saved);
    setRaw(prev => [...prev.filter(f => favoriteKey(f) !== key), saved].sort(byName));
  }, []);

  const removeLocal = useCallback((key: string) => {
    setRaw(prev => prev.filter(f => favoriteKey(f) !== key));
  }, []);

  // Os nutrientes salvos carregam o dv de quando foram gravados — re-normaliza
  // na leitura, para que mudar o perfil repinte os percentuais na hora.
  const favorites = useMemo(
    () => raw.map(f => ({ ...f, nutrients: withCurrentDv(f.nutrients, dvMap) })),
    [raw, dvMap]
  );

  const value = useMemo(
    () => ({ error, favorites, loading, patchFavorite, patchLocal, refresh, removeLocal, upsertLocal }),
    [error, favorites, loading, patchFavorite, patchLocal, refresh, removeLocal, upsertLocal]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites fora do FavoritesProvider');
  return ctx;
}
