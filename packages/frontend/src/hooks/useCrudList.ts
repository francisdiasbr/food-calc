import { useEffect, useState } from 'react';
import { api } from '../utils/api';

interface Options<T> {
  loadError: string;
  /** Ordem mantida ao inserir e atualizar (sem `sort`, novos itens entram no fim). */
  sort?: (a: T, b: T) => number;
  onLoaded?: (items: T[]) => void;
}

/**
 * Lista REST simples: carrega em `path`, cria com POST, atualiza com PATCH `path/:id`
 * e remove com DELETE `path/:id`. Cada operação devolve o resultado (ou null/false)
 * e, em falha, grava a mensagem em `error`.
 */
export function useCrudList<T extends { _id: string }>(path: string, { loadError, sort, onLoaded }: Options<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<T[]>(path)
      .then(data => { setItems(sort ? [...data].sort(sort) : data); onLoaded?.(data); })
      .catch(() => setError(loadError))
      .finally(() => setLoading(false));
  }, [path]);

  const place = (list: T[]) => (sort ? [...list].sort(sort) : list);

  const add = async (body: unknown, failMessage: string, { prepend = false } = {}): Promise<T | null> => {
    setError('');
    try {
      const saved = await api.post<T>(path, body);
      setItems(prev => place(prepend ? [saved, ...prev] : [...prev, saved]));
      return saved;
    } catch {
      setError(failMessage);
      return null;
    }
  };

  const update = async (id: string, body: unknown, failMessage: string): Promise<T | null> => {
    setError('');
    try {
      const saved = await api.patch<T>(`${path}/${id}`, body);
      setItems(prev => place(prev.map(item => item._id === id ? saved : item)));
      return saved;
    } catch {
      setError(failMessage);
      return null;
    }
  };

  const remove = async (id: string, failMessage: string): Promise<boolean> => {
    setError('');
    try {
      await api.delete(`${path}/${id}`);
      setItems(prev => prev.filter(item => item._id !== id));
      return true;
    } catch {
      setError(failMessage);
      return false;
    }
  };

  return { items, setItems, loading, error, setError, add, update, remove };
}
