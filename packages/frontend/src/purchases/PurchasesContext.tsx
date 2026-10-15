import { createContext, ReactNode, useContext, useState } from 'react';
import { useLoadData } from '../app/hooks/useLoadData';
import { useToast } from '../app/toast';
import favoritesService from '../favorites/service/FavoritesService';
import { formatQty, productKey } from './helpers';
import creditsService from './service/CreditsService';
import receiptsService from './service/ReceiptsService';
import { CompareResult, CreditEntry, PaymentMethod, Receipt, ReceiptProduct, Store, STORE_LABELS } from './types';

interface PurchasesContextValue {
  addCredit: (credit: CreditEntry) => void;
  addReceipt: (receipt: Receipt) => void;
  /** Comparação de preços por nota e loja; enquanto uma busca roda, `comparing` bloqueia as outras. */
  compare: {
    clear: (receiptId: string, store: Store) => void;
    comparing: string | null;
    isComparing: (receiptId: string, store: Store) => boolean;
    results: (receiptId: string, store: Store) => CompareResult[] | undefined;
    run: (receipt: Receipt, store: Store) => Promise<void>;
    select: (receiptId: string, store: Store, productIdx: number, optionIdx: number) => void;
    selections: (receiptId: string, store: Store) => number[];
  };
  credits: CreditEntry[];
  deleteCredit: (id: string) => Promise<void>;
  deleteReceipt: (id: string) => Promise<void>;
  error: string;
  expandedId: string | null;
  loading: boolean;
  receipts: Receipt[];
  setError: (message: string) => void;
  setPaymentMethod: (id: string, method: PaymentMethod) => Promise<void>;
  /** Estrela de favorito por produto: vale para o mesmo produto em todas as notas. */
  star: {
    isStarred: (product: ReceiptProduct) => boolean;
    isStarring: (product: ReceiptProduct) => boolean;
    run: (product: ReceiptProduct) => Promise<void>;
  };
  toggleExpanded: (id: string) => void;
}

const PurchasesContext = createContext<PurchasesContextValue | null>(null);

const compareKey = (receiptId: string, store: Store) => `${receiptId}:${store}`;

/** Estado da aba de compras (notas, créditos, comparação, estrela); montado dentro da própria tela. A NF-e tem o NfeContext. */
export function PurchasesProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const { data: { credits, receipts }, error, loading, setData, setError } = useLoadData({
    initial: { credits: [] as CreditEntry[], receipts: [] as Receipt[] },
    loadData: async () => {
      const [receipts, credits] = await Promise.all([receiptsService.loadAll(), creditsService.loadAll()]);
      return { credits, receipts };
    },
    loadingErrorMessage: 'Erro ao carregar os dados.',
  });
  const setCredits = (update: (prev: CreditEntry[]) => CreditEntry[]) => setData(d => ({ ...d, credits: update(d.credits) }));
  const setReceipts = (update: (prev: Receipt[]) => Receipt[]) => setData(d => ({ ...d, receipts: update(d.receipts) }));

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [compareData, setCompareData] = useState<Record<string, CompareResult[]>>({});
  const [compareSelections, setCompareSelections] = useState<Record<string, number[]>>({});
  const [comparing, setComparing] = useState<string | null>(null);
  const [starredKeys, setStarredKeys] = useState<Set<string>>(new Set());
  const [starring, setStarring] = useState<string | null>(null);

  const addReceipt = (receipt: Receipt) => setReceipts(prev => [receipt, ...prev]);
  const addCredit = (credit: CreditEntry) => setCredits(prev => [credit, ...prev]);

  const deleteReceipt = async (id: string) => {
    try {
      await receiptsService.remove(id);
      setReceipts(prev => prev.filter(r => r._id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch {
      setError('Erro ao remover a nota.');
    }
  };

  const deleteCredit = async (id: string) => {
    try {
      await creditsService.remove(id);
      setCredits(prev => prev.filter(c => c._id !== id));
    } catch {
      setError('Erro ao remover o crédito.');
    }
  };

  // Otimista: a tela muda na hora; se falhar, volta a forma anterior e avisa
  const setPaymentMethod = async (id: string, method: PaymentMethod) => {
    const previous = receipts.find(r => r._id === id)?.paymentMethod ?? '';
    setReceipts(prev => prev.map(r => r._id === id ? { ...r, paymentMethod: method } : r));
    try {
      await receiptsService.updatePaymentMethod(id, method);
    } catch {
      setReceipts(prev => prev.map(r => r._id === id ? { ...r, paymentMethod: previous } : r));
      toast.error('Não foi possível salvar a forma de pagamento.');
    }
  };

  const compare = {
    clear: (receiptId: string, store: Store) => {
      const key = compareKey(receiptId, store);
      setCompareData(prev => { const n = { ...prev }; delete n[key]; return n; });
      setCompareSelections(prev => { const n = { ...prev }; delete n[key]; return n; });
    },
    comparing,
    isComparing: (receiptId: string, store: Store) => comparing === compareKey(receiptId, store),
    results: (receiptId: string, store: Store) => compareData[compareKey(receiptId, store)],
    run: async (receipt: Receipt, store: Store) => {
      const key = compareKey(receipt._id, store);
      setComparing(key);
      setError('');
      try {
        const data = await receiptsService.loadComparison(receipt.products, store);
        setCompareData(prev => ({ ...prev, [key]: data }));
        setCompareSelections(prev => ({ ...prev, [key]: data.map(() => 0) }));
      } catch {
        setError(`Erro ao buscar preços do ${STORE_LABELS[store]}.`);
      } finally {
        setComparing(null);
      }
    },
    select: (receiptId: string, store: Store, productIdx: number, optionIdx: number) => {
      const key = compareKey(receiptId, store);
      const data = compareData[key] ?? [];
      setCompareSelections(prev => ({
        ...prev,
        [key]: (prev[key] ?? data.map(() => 0)).map((v, idx) => idx === productIdx ? optionIdx : v),
      }));
    },
    selections: (receiptId: string, store: Store) => {
      const key = compareKey(receiptId, store);
      return compareSelections[key] ?? (compareData[key] ?? []).map(() => 0);
    },
  };

  const star = {
    isStarred: (product: ReceiptProduct) => starredKeys.has(productKey(product)),
    isStarring: (product: ReceiptProduct) => starring === productKey(product),
    run: async (product: ReceiptProduct) => {
      const key = productKey(product);
      if (starredKeys.has(key) || starring === key) return;
      setStarring(key);
      try {
        await favoritesService.saveFromProduct(product.name, formatQty(product.quantity, product.unit));
        setStarredKeys(prev => new Set([...prev, key]));
      } catch {
        toast.error('Não foi possível salvar o produto nos favoritos.');
      } finally {
        setStarring(null);
      }
    },
  };

  const toggleExpanded = (id: string) => setExpandedId(prev => prev === id ? null : id);

  const value: PurchasesContextValue = {
    addCredit, addReceipt, compare, credits, deleteCredit, deleteReceipt, error, expandedId, loading,
    receipts, setError, setPaymentMethod, star, toggleExpanded,
  };
  return <PurchasesContext.Provider value={value}>{children}</PurchasesContext.Provider>;
}

export function usePurchases(): PurchasesContextValue {
  const ctx = useContext(PurchasesContext);
  if (!ctx) throw new Error('usePurchases fora do PurchasesProvider');
  return ctx;
}
