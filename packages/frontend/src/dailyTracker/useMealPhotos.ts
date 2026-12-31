import { useLoadData } from '../app/hooks/useLoadData';
import { compressImage } from '../app/util/compressImage';
import mealPhotosService, { MealPhoto } from './service/MealPhotosService';
import { Period } from './types';

/** Fotos das refeições do dia selecionado. */
export function useMealPhotos(date: string) {
  const { data, error, loading, setData, setError } = useLoadData<MealPhoto[]>({
    deps: [date],
    initial: [],
    loadData: () => mealPhotosService.loadByDate(date),
    loadingErrorMessage: 'Erro ao carregar as fotos.',
  });

  async function add(period: Period, file: File) {
    setError('');
    try {
      const saved = await mealPhotosService.save(date, period, await compressImage(file));
      setData(prev => [...prev, saved]);
    } catch {
      setError('Erro ao salvar a foto.');
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Remover esta foto?')) return;
    setError('');
    try {
      await mealPhotosService.remove(id);
      setData(prev => prev.filter(p => p._id !== id));
    } catch {
      setError('Erro ao remover a foto.');
    }
  }

  // Ao trocar de dia, as fotos do anterior não aparecem enquanto as novas carregam
  return { add, error, loading, photos: data.filter(p => p.date === date), remove };
}
