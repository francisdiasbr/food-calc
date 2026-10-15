import { beforeEach, describe, expect, it, vi } from 'vitest';
import FavoritesService from '../FavoritesService';
import { FavoriteEntry } from '../../types';

const fav = {
  _id: 'f1', brand: 'B', category: 'Frutas Tropicais', composition: 'c', food: 'maçã', foodEN: 'apple', foodImage: 'img',
  foodKey: 'maca', nutrients: [], nutriScore: 3, quantity: '100g', quantityKey: '100g', source: 'manual',
} as FavoriteEntry;

beforeEach(() => { vi.clearAllMocks(); });

describe('FavoritesService', () => {
  it('saveManual faz trim, gera as chaves e usa "Não categorizado" sem categoria', () => {
    const post = vi.spyOn(FavoritesService, 'post').mockResolvedValue(fav);
    FavoritesService.saveManual({ brand: '  ', category: '', composition: ' ', food: ' Batata Palha ', nutrients: [], quantity: ' 25g ' });
    expect(post).toHaveBeenCalledWith({
      brand: undefined, category: 'Não categorizado', composition: undefined, food: 'Batata Palha', foodImage: undefined,
      foodKey: 'batata_palha', nutrients: [], quantity: '25g', quantityKey: '25g', source: 'manual',
    });
  });

  it('saveWithQuantity copia o original com a nova quantidade e a nova chave', () => {
    const post = vi.spyOn(FavoritesService, 'post').mockResolvedValue(fav);
    FavoritesService.saveWithQuantity(fav, '200g', []);
    expect(post.mock.calls[0][0]).toMatchObject({ foodKey: 'maca', quantity: '200g', quantityKey: '200g', source: 'manual' });
    expect(post.mock.calls[0][0]).not.toHaveProperty('_id');
  });

  it('PATCH e DELETE mandam só o par de chaves do favorito', () => {
    const apiPatch = vi.spyOn(FavoritesService.api, 'patch').mockResolvedValue({});
    const del = vi.spyOn(FavoritesService, 'delete').mockResolvedValue(undefined);
    FavoritesService.updateFields(fav, { category: 'Doces' });
    FavoritesService.deleteFavorite(fav);
    expect(apiPatch).toHaveBeenCalledWith('favorites', { category: 'Doces', foodKey: 'maca', quantityKey: '100g' });
    expect(del).toHaveBeenCalledWith({ foodKey: 'maca', quantityKey: '100g' });
  });

  it('loadImage busca na sub-rota e devolve só a imagem', async () => {
    const search = vi.spyOn(FavoritesService, 'search').mockResolvedValue({ foodImage: 'data:x' });
    await expect(FavoritesService.loadImage(fav)).resolves.toBe('data:x');
    expect(search).toHaveBeenCalledWith({ foodKey: 'maca', quantityKey: '100g' }, 'favorites/image');
  });
});
