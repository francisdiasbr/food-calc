import BaseService from '../../service/BaseService';
import { UNCATEGORIZED } from '../../nutrition/categories';
import { FavoriteEntry, FavoriteRef, NutritionResult } from '../types';
import { Nutrient, NutriScoreFields } from '../../types';
import { toKey } from '../../app/util/text';

export interface PropagateResult {
  dailyMealsUpdated: number;
  mealsUpdated: number;
  recipesUpdated: number;
}

/** O que o formulário manual tem em mãos ao gravar (textos ainda sem trim). */
export interface ManualFavoriteDraft {
  brand: string;
  category: string;
  composition: string;
  food: string;
  foodImage?: string;
  nutrients: Nutrient[];
  quantity: string;
}

const toRef = ({ foodKey, quantityKey }: FavoriteRef): FavoriteRef => ({ foodKey, quantityKey });

const parseImage = ({ foodImage }: { foodImage: string | null }) => foodImage;

/**
 * Favoritos são identificados por (foodKey, quantityKey), não por `_id`:
 * PATCH e DELETE recebem o par no corpo da requisição. O POST é upsert pelo par.
 */
class FavoritesService extends BaseService {
  prefix = 'favorites';

  deleteFavorite(fav: FavoriteRef) {
    return this.delete(toRef(fav));
  }

  loadAll() {
    return this.get<FavoriteEntry[]>(undefined, this.prefix, { cache: true });
  }

  /** `foodImage` fica fora da listagem (pode ser base64 de ~1 MB); carrega sob demanda. */
  async loadImage(fav: FavoriteRef) {
    return parseImage(await this.search<{ foodImage: string | null }>(toRef(fav), `${this.prefix}/image`));
  }

  /** Reaplica os nutrientes do favorito nas refeições, receitas e diário que o usam. */
  propagate(fav: FavoriteRef) {
    return this.post<PropagateResult>(toRef(fav), `${this.prefix}/propagate`);
  }

  /** Item de nota fiscal sem nutrientes; sem chaves no corpo, o backend as deriva do nome e da quantidade. */
  saveFromProduct(food: string, quantity: string) {
    return this.post<FavoriteEntry>({ food, nutrients: [], quantity, source: 'manual' });
  }

  saveFromSearch(result: NutritionResult) {
    const { food, foodKey, nutrients, quantity, quantityKey, source } = result;
    return this.post<FavoriteEntry>({ category: UNCATEGORIZED, food, foodKey, nutrients, quantity, quantityKey, source });
  }

  saveManual({ brand, category, composition, food, foodImage, nutrients, quantity }: ManualFavoriteDraft) {
    return this.post<FavoriteEntry>({
      brand: brand.trim() || undefined,
      category: category || UNCATEGORIZED,
      composition: composition.trim() || undefined,
      food: food.trim(),
      foodImage: foodImage || undefined,
      foodKey: toKey(food),
      nutrients,
      quantity: quantity.trim(),
      quantityKey: toKey(quantity),
      source: 'manual',
    });
  }

  /** Outra quantidade do mesmo alimento: novo registro com os dados do original e nutrientes escalados. */
  saveWithQuantity(fav: FavoriteEntry, quantity: string, nutrients: Nutrient[]) {
    const { brand, category, composition, food, foodEN, foodImage, foodKey, source } = fav;
    return this.post<FavoriteEntry>({
      brand, category, composition, food, foodEN, foodImage, foodKey, nutrients, quantity, quantityKey: toKey(quantity), source,
    });
  }

  /** Grava campos; o backend devolve a nota recalculada. */
  updateFields(fav: FavoriteRef, fields: Record<string, unknown>) {
    return this.api.patch<NutriScoreFields>(this.prefix, { ...toRef(fav), ...fields });
  }
}

export default new FavoritesService();
