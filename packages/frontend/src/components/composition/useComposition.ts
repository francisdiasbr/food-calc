import { useEffect, useState } from 'react';
import { Ingredient, Nutrient, withCurrentDv } from '../../types';
import { useDvMap } from '../../dv/DvContext';
import { sumNutrients } from '../../utils/nutrients';
import { useToast } from '../../hooks/useToast';
import { api } from '../../utils/api';

export interface Composition {
  _id: string;
  name: string;
  ingredients: Ingredient[];
  totalCalories?: number;
  totalNutrients?: Nutrient[];
}

export function toggleInSet(set: Set<string>, id: string): Set<string> {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

/**
 * Estado e CRUD de uma lista de composições (refeições ou receitas): carga,
 * cartões expandidos, modal de criação/edição com nome + ingredientes e totais.
 * Campos extras do formulário ficam na página, que os passa em `save(extra)`.
 */
export function useComposition<T extends Composition>(endpoint: string, messages: { load: string; save: string }) {
  const dvMap = useDvMap();
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api.get<T[]>(endpoint)
      .then(data => setItems(data.map(item => ({ ...item, totalNutrients: withCurrentDv(item.totalNutrients || [], dvMap) }))))
      .catch(() => setError(messages.load))
      .finally(() => setLoading(false));
  }, []);

  const totalCalories = ingredients.reduce((sum, ing) => sum + ing.calories, 0);
  const totalNutrients = ingredients.length > 0
    ? sumNutrients(ingredients.map(ing => ing.nutrients), dvMap)
    : [];

  const openNew = () => setShowModal(true);

  const openEdit = (item: T) => {
    setEditing(item);
    setName(item.name);
    setIngredients(item.ingredients.map(ing => ({
      food: ing.food,
      quantity: ing.quantity,
      calories: ing.calories ?? 0,
      nutrients: ing.nutrients ?? [],
    })));
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setName('');
    setIngredients([]);
  };

  /** Grava (cria ou atualiza) e devolve se deu certo; a página decide o que fazer depois. */
  const save = async (extra: Record<string, unknown> = {}): Promise<boolean> => {
    if (!name.trim() || ingredients.length === 0) return false;

    const payload = {
      name: name.trim(),
      ...extra,
      ingredients: ingredients.map(ing => ({
        food: ing.food,
        quantity: ing.quantity,
        calories: Math.round(ing.calories),
        nutrients: ing.nutrients,
      })),
      totalCalories: Math.round(totalCalories),
      totalNutrients,
    };

    setSaving(true);
    try {
      if (editing) {
        const saved = await api.patch<T>(`${endpoint}/${editing._id}`, payload);
        setItems(prev => prev.map(item => item._id === saved._id ? saved : item));
      } else {
        const saved = await api.post<T>(endpoint, payload);
        setItems(prev => [saved, ...prev]);
      }
      toast.show();
      return true;
    } catch {
      setError(messages.save);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string): Promise<boolean> => {
    try {
      await api.delete(`${endpoint}/${id}`);
      setItems(prev => prev.filter(item => item._id !== id));
      setExpandedIds(prev => { const next = new Set(prev); next.delete(id); return next; });
      return true;
    } catch {
      return false;
    }
  };

  const toggleExpand = (id: string) => setExpandedIds(prev => toggleInSet(prev, id));

  return {
    items, setItems, loading, error, setError,
    expandedIds, toggleExpand,
    showModal, editing, openNew, openEdit, closeModal,
    name, setName, ingredients, setIngredients, totalCalories, totalNutrients,
    saving, save, remove, toastVisible: toast.visible,
  };
}
