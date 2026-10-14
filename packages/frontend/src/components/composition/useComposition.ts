import { useEffect, useState } from 'react';
import { Composition, Ingredient } from '../../types';
import { useDvMap } from '../../dv/DvContext';
import { sumNutrients, withCurrentDv } from '../../utils/nutrients';
import { useToast } from '../../hooks/useToast';
import type CompositionService from '../../services/CompositionService';
import { toggleInSet } from '../../utils/sets';

export type { Composition };

/**
 * Estado e CRUD de uma lista de composições (refeições ou receitas): carga,
 * cartões expandidos, modal de criação/edição com nome + ingredientes e totais.
 * Campos extras do formulário ficam na página, que os passa em `save(extra)`.
 */
export function useComposition<T extends Composition>(service: CompositionService<T>, messages: { load: string; save: string }) {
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
    service.loadAll()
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
      calories: ing.calories ?? 0,
      food: ing.food,
      nutrients: ing.nutrients ?? [],
      quantity: ing.quantity,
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

    setSaving(true);
    try {
      const saved = await service.save({ ingredients, name, totalCalories, totalNutrients }, extra, editing?._id);
      setItems(prev => editing ? prev.map(item => item._id === saved._id ? saved : item) : [saved, ...prev]);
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
      await service.remove(id);
      setItems(prev => prev.filter(item => item._id !== id));
      setExpandedIds(prev => { const next = new Set(prev); next.delete(id); return next; });
      return true;
    } catch {
      return false;
    }
  };

  const toggleExpand = (id: string) => setExpandedIds(prev => toggleInSet(prev, id));

  return {
    closeModal,
    editing,
    error,
    expandedIds,
    ingredients,
    items,
    loading,
    name,
    openEdit,
    openNew,
    remove,
    save,
    saving,
    setError,
    setIngredients,
    setItems,
    setName,
    showModal,
    toastVisible: toast.visible,
    toggleExpand,
    totalCalories,
    totalNutrients,
  };
}
