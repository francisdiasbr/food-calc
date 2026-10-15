import { toKey } from '../../../app/util/text';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../../../nutrition/quantity';
import { Nutrient } from '../../../types';
import { FavoriteEntry } from '../../types';

/** Reescala os nutrientes para outra quantidade; devolve a mensagem quando as unidades não batem. */
export function scaleTo(fav: FavoriteEntry, newQty: string): { error: string } | { nutrients: Nutrient[]; quantityKey: string } {
  const ratio = calcRatio(fav.quantity, newQty);
  if (ratio === 'incompatible') return { error: incompatibleQuantityMessage(fav.quantity, newQty) };
  return { nutrients: ratio ? scaleNutrients(fav.nutrients, ratio) : fav.nutrients, quantityKey: toKey(newQty) };
}
