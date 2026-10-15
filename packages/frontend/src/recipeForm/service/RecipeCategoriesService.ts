import BaseService from '../../service/BaseService';

export type CategoryGroup = 'mundo' | 'outras';

export interface CustomCategory {
  _id: string;
  group: CategoryGroup;
  name: string;
}

/** Categorias de receita criadas pelo usuário (as padrão vivem em RECIPE_CATEGORIES). */
class RecipeCategoriesService extends BaseService {
  prefix = 'recipe-categories';

  loadAll() {
    return this.get<CustomCategory[]>(undefined, this.prefix, { cache: true });
  }
}

export default new RecipeCategoriesService();
