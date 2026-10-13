import { useEffect, useState } from 'react';
import { api } from '../utils/api';

interface Options<T> {
  loadError: string;
  onLoaded?: (items: T[]) => void;
  /** Ordem mantida ao inserir e atualizar (sem `sort`, novos itens entram no fim). */
  sort?: (a: T, b: T) => number;
}

/**
 * Lista REST simples: carrega em `path`, cria com POST, atualiza com PATCH `path/:id`
 * e remove com DELETE `path/:id`. Cada operação devolve o resultado (ou null/false)
 * e, em falha, grava a mensagem em `error`.
 */
export function useCrudList<T extends { _id: string }>(path: string, { loadError, onLoaded, sort }: Options<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const place = (list: T[]) => (sort ? [...list].sort(sort) : list);

  useEffect(() => {
    api.get<T[]>(path)
      .then(data => { setItems(place(data)); onLoaded?.(data); })
      .catch(() => setError(loadError))
      .finally(() => setLoading(false));
  }, [path]);

  // Limpa o erro, executa e, se falhar, grava `failMessage` e devolve `fallback`
  const attempt = async <R,>(failMessage: string, fallback: R, op: () => Promise<R>): Promise<R> => {
    setError('');
    try {
      return await op();
    } catch {
      setError(failMessage);
      return fallback;
    }
  };

  const add = (body: unknown, failMessage: string, { prepend = false } = {}): Promise<T | null> =>
    attempt(failMessage, null, async () => {
      const saved = await api.post<T>(path, body);
      setItems(prev => place(prepend ? [saved, ...prev] : [...prev, saved]));
      return saved;
    });

  const update = (id: string, body: unknown, failMessage: string): Promise<T | null> =>
    attempt(failMessage, null, async () => {
      const saved = await api.patch<T>(`${path}/${id}`, body);
      setItems(prev => place(prev.map(item => item._id === id ? saved : item)));
      return saved;
    });

  const remove = (id: string, failMessage: string): Promise<boolean> =>
    attempt(failMessage, false, async () => {
      await api.delete(`${path}/${id}`);
      setItems(prev => prev.filter(item => item._id !== id));
      return true;
    });

  return { add, error, items, loading, remove, setError, setItems, update };
}
