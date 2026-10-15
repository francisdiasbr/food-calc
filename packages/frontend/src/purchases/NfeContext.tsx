import { createContext, ReactNode, useContext, useState } from 'react';
import { errorMessage } from '../app/util/errors';
import { usePurchases } from './PurchasesContext';
import receiptsService from './service/ReceiptsService';
import { ParsedReceipt } from './types';

interface NfeContextValue {
  cancel: () => void;
  fetch: () => Promise<void>;
  fetching: boolean;
  preview: ParsedReceipt | null;
  save: () => Promise<void>;
  saving: boolean;
  setUrl: (url: string) => void;
  url: string;
}

const NfeContext = createContext<NfeContextValue | null>(null);

/**
 * Leitura de NF-e pela URL: o campo e a prévia ficam em pontos diferentes da tela. Contexto próprio, aninhado no
 * PurchasesProvider (como o FilterPanelContext do siga-front), para que digitar a URL não re-renderize a linha do tempo.
 */
export function NfeProvider({ children }: { children: ReactNode }) {
  const { addReceipt, setError } = usePurchases();
  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState<ParsedReceipt | null>(null);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    if (!url.trim()) return;
    setFetching(true);
    setError('');
    setPreview(null);
    try {
      setPreview(await receiptsService.loadNfe(url));
    } catch (err: unknown) {
      setError(errorMessage(err, 'Erro ao buscar a NF-e.'));
    } finally {
      setFetching(false);
    }
  };

  const save = async () => {
    if (!preview) return;
    setSaving(true);
    try {
      addReceipt(await receiptsService.saveNfe(preview, url));
      setPreview(null);
      setUrl('');
    } catch {
      setError('Erro ao salvar a nota.');
    } finally {
      setSaving(false);
    }
  };

  const value: NfeContextValue = { cancel: () => setPreview(null), fetch, fetching, preview, save, saving, setUrl, url };
  return <NfeContext.Provider value={value}>{children}</NfeContext.Provider>;
}

export function useNfe(): NfeContextValue {
  const ctx = useContext(NfeContext);
  if (!ctx) throw new Error('useNfe fora do NfeProvider');
  return ctx;
}
