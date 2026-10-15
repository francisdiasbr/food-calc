import BaseService from '../../service/BaseService';
import { ShoppingItem } from '../types';

export type ShoppingDraft = Pick<ShoppingItem, 'category' | 'name' | 'quantity'>;

class ShoppingListService extends BaseService {
  prefix = 'shopping-list';

  /** Remove de uma vez os itens já marcados como comprados. */
  deleteChecked() {
    return this.delete({}, `${this.prefix}/checked`);
  }

  loadAll() {
    return this.get<ShoppingItem[]>();
  }

  save({ category, name, quantity }: ShoppingDraft) {
    return this.post<ShoppingItem>({ category, name: name.trim(), quantity: quantity.trim() });
  }
}

export default new ShoppingListService();
