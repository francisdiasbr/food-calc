import BaseService from '../../service/BaseService';
import { StockItem } from '../types';

/** Campos do formulário; vazios não são enviados. */
export type StockDraft = Pick<StockItem, 'name' | 'quantity'> & Partial<Pick<StockItem, 'category' | 'expiryDate' | 'purchaseDate'>>;

class StockService extends BaseService {
  prefix = 'stock';

  loadAll() {
    return this.get<StockItem[]>();
  }

  save({ category, expiryDate, name, purchaseDate, quantity }: StockDraft) {
    return this.post<StockItem>({
      category: category || undefined,
      expiryDate: expiryDate || undefined,
      name: name.trim(),
      purchaseDate: purchaseDate || undefined,
      quantity: quantity.trim(),
    });
  }
}

export default new StockService();
