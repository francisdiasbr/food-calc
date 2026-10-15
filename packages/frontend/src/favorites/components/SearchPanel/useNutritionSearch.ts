import { useEffect, useState } from 'react';
import { errorMessage } from '../../../app/util/errors';
import { toKey } from '../../../app/util/text';
import { favoriteKey, useFavorites } from '../../FavoritesContext';
import favoritesService from '../../service/FavoritesService';
import nutritionService from '../../service/NutritionService';
import { NutritionResult } from '../../types';

const TOAST_MS = 3000;

/**
 * Busca no Edamam e o resultado: refazer com outra quantidade, renomear antes de favoritar
 * e favoritar/desfavoritar. Favoritar mostra um aviso por 3 s e depois limpa o resultado.
 */
export function useNutritionSearch() {
  const { removeLocal, upsertLocal } = useFavorites();
  const [food, setFood] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<NutritionResult | null>(null);
  const [favoriting, setFavoriting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const closeToast = () => {
    setShowToast(false);
    setResult(null);
  };

  useEffect(() => {
    if (!showToast) return;
    const timer = setTimeout(closeToast, TOAST_MS);
    return () => clearTimeout(timer);
  }, [showToast]);

  const fetchNutrition = async (quantity?: string) => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      // O ApiError já carrega a mensagem do backend (404 de não encontrado, 429 de rate limit da Edamam)
      setResult(await nutritionService.load({ food: food.trim(), quantity }));
    } catch (err) {
      setError(errorMessage(err, 'Erro ao buscar informações nutricionais.'));
    } finally {
      setLoading(false);
    }
  };

  const search = async () => {
    if (!food.trim()) return;
    await fetchNutrition();
  };

  const changeQuantity = async (quantity: string) => {
    if (!quantity.trim() || !food.trim()) return;
    await fetchNutrition(quantity.trim());
  };

  // Só muda o nome que vai para o favorito; não refaz a busca
  const rename = (name: string) => {
    if (!result) return;
    setResult({ ...result, food: name, foodKey: toKey(name) });
  };

  const toggleFavorite = async () => {
    if (!result || favoriting) return;
    setFavoriting(true);
    try {
      if (result.favorited) {
        const ref = { foodKey: result.foodKey ?? '', quantityKey: result.quantityKey ?? '' };
        await favoritesService.deleteFavorite(ref);
        setResult({ ...result, favorited: false });
        removeLocal(favoriteKey(ref));
      } else {
        const saved = await favoritesService.saveFromSearch(result);
        setResult({ ...result, favorited: true });
        setShowToast(true);
        upsertLocal(saved);
      }
    } catch {
      setError('Não foi possível atualizar o favorito.');
    } finally {
      setFavoriting(false);
    }
  };

  return { changeQuantity, closeToast, error, favoriting, food, loading, rename, result, search, setFood, showToast, toggleFavorite };
}
