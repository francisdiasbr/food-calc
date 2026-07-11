import { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../../utils/apiBase';
import { RECIPE_CATEGORIES, WORLD_CATEGORIES } from './constants';

export type CategoryGroup = 'mundo' | 'outras';

export interface CustomCategory {
  _id: string;
  name: string;
  group: CategoryGroup;
}

export interface CategorySection {
  title: string;
  group: CategoryGroup;
  categories: { name: string; custom?: CustomCategory }[];
}

/**
 * As categorias padrão vivem no enum RecipeCategory; as criadas pelo usuário vêm
 * do backend. Este hook junta as duas e monta os grupos da grade.
 */
export function useRecipeCategories() {
  const [custom, setCustom] = useState<CustomCategory[]>([]);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/recipe-categories`);
      if (res.ok) setCustom(await res.json());
    } catch { /* segue só com as padrão */ }
  }, []);

  useEffect(() => { load(); }, [load]);

  const addCategory = async (name: string, group: CategoryGroup) => {
    const res = await fetch(`${API_BASE}/api/recipe-categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, group }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erro ao criar a categoria.');
    setCustom(prev => [...prev, data]);
  };

  const deleteCategory = async (id: string) => {
    const res = await fetch(`${API_BASE}/api/recipe-categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erro ao excluir a categoria.');
    setCustom(prev => prev.filter(c => c._id !== id));
  };

  const customIn = (group: CategoryGroup) =>
    custom.filter(c => c.group === group).map(c => ({ name: c.name, custom: c }));

  const sections: CategorySection[] = [
    {
      title: 'Receitas do mundo',
      group: 'mundo',
      categories: [...WORLD_CATEGORIES.map(name => ({ name })), ...customIn('mundo')],
    },
    {
      title: 'Outras',
      group: 'outras',
      categories: [
        ...RECIPE_CATEGORIES.filter(c => !WORLD_CATEGORIES.includes(c)).map(name => ({ name })),
        ...customIn('outras'),
      ],
    },
  ];

  // Lista plana para os seletores de categoria (modal e dropdown do card)
  const allCategories = [...RECIPE_CATEGORIES, ...custom.map(c => c.name)];

  return { sections, allCategories, addCategory, deleteCategory, reload: load };
}
