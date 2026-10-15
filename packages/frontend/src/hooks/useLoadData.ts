import { DependencyList, useCallback, useEffect, useState } from 'react';

interface LoadDataParams<T> {
  /** Recarrega quando algum valor muda (como `updatedDate`/`additionalProps` no siga-front). */
  deps?: DependencyList;
  /** Valor antes da primeira resposta. */
  initial: T;
  loadData: () => Promise<T>;
  /** Mensagem em `error` quando a carga falha; sem ela a falha é silenciosa e fica o `initial`. */
  loadingErrorMessage?: string;
}

/**
 * Núcleo do `useLoadData` do siga-front: carrega ao montar e quando `deps` mudam,
 * com `loading`, `error` e `retry`. Os dados anteriores ficam na tela durante a recarga.
 *
 * `setData` e `setError` ficam expostos para as ações da tela (criar, remover, validar)
 * atualizarem o mesmo estado sem um segundo `useState`.
 */
export function useLoadData<T>({ deps = [], initial, loadData, loadingErrorMessage = '' }: LoadDataParams<T>) {
  const [data, setData] = useState<T>(initial);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // A resposta de uma carga substituída (ex.: trocou de semana antes de chegar) é descartada
    let stale = false;
    setLoading(true);
    loadData()
      .then(result => { if (!stale) { setData(result); setError(''); } })
      .catch(() => { if (!stale) setError(loadingErrorMessage); })
      .finally(() => { if (!stale) setLoading(false); });
    return () => { stale = true; };
  }, [...deps, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  const retry = useCallback(() => setAttempt(n => n + 1), []);

  return { data, error, loading, retry, setData, setError };
}
