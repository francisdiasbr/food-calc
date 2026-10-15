import { useEffect, useState } from 'react';
import { favoriteKey, useFavorites } from '../../FavoritesContext';
import favoritesService from '../../service/FavoritesService';
import { FavoriteEntry } from '../../types';

// Fotos já buscadas nesta sessão (com ou sem resultado), para não repetir a busca
const fetched = new Set<string>();
// Busca em andamento: a segunda montagem do StrictMode (dev) reaproveita a mesma requisição
const inFlight = new Map<string, Promise<string | null>>();

/**
 * A listagem não traz `foodImage` (base64 pesado): busca ao abrir o detalhe e mescla no estado,
 * para que editar/duplicar quantidade (que reenviam `fav.foodImage`) preservem a foto.
 * Devolve se a busca está em andamento.
 */
export function useFavoriteImage(fav: FavoriteEntry) {
  const { patchLocal } = useFavorites();
  const [loading, setLoading] = useState(false);
  const key = favoriteKey(fav);

  useEffect(() => {
    if (fav.foodImage || fetched.has(key)) return;

    let cancelled = false;
    setLoading(true);
    const request = inFlight.get(key) ?? favoritesService.loadImage(fav);
    inFlight.set(key, request);
    request
      .then(foodImage => {
        fetched.add(key);
        if (!cancelled && foodImage) patchLocal(key, { foodImage });
      })
      .catch(() => {})
      .finally(() => {
        inFlight.delete(key);
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return loading;
}
