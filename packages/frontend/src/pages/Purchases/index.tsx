import { useEffect, useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import * as S from './styles';
import { api } from '../../utils/api';


interface ReceiptProduct {
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

interface PricePerUnit {
  value: number;
  label: string;
}

interface CompareOption {
  name: string;
  price: number | null;
  link: string | null;
  pricePerUnit: PricePerUnit | null;
}

interface CompareResult {
  receiptName: string;
  receiptUnitPrice: number;
  receiptUnit: string;
  receiptPricePerUnit: PricePerUnit | null;
  receiptActualBase: number | null;
  options: CompareOption[];
}

type PaymentMethod = 'va' | 'pix' | 'fernando' | '';
const PAYMENT_METHODS: Exclude<PaymentMethod, ''>[] = ['va', 'pix', 'fernando'];
const PAYMENT_LABELS: Record<Exclude<PaymentMethod, ''>, string> = {
  va: 'VA',
  pix: 'PIX',
  fernando: 'Fernando',
};

type Store = 'atacadao' | 'carrefour';
const STORE_LABELS: Record<Store, string> = {
  atacadao: 'Atacadão',
  carrefour: 'Carrefour',
};

interface ParsedReceipt {
  chave?: string;
  store: { name: string; cnpj: string; address: string };
  issuedAt: string;
  number: string;
  series: string;
  total: number;
  discount: number;
  products: ReceiptProduct[];
}

interface Receipt extends ParsedReceipt {
  _id: string;
  url: string;
  month: string;
  paymentMethod: PaymentMethod;
}

interface CreditEntry {
  _id: string;
  date: string;
  amount: number;
  description: string;
  month: string;
}

interface CreditBalance {
  creditId: string;
  used: number;
  remaining: number;
  /** Saldo acumulado do cartão após este período (sobra ou débito dos períodos anteriores incluídos) */
  cardBalance: number;
}

interface ManualItem {
  name: string;
  price: string;
}

const MONTH_NAMES: Record<string, string> = {
  '01': 'Janeiro', '02': 'Fevereiro', '03': 'Março', '04': 'Abril',
  '05': 'Maio', '06': 'Junho', '07': 'Julho', '08': 'Agosto',
  '09': 'Setembro', '10': 'Outubro', '11': 'Novembro', '12': 'Dezembro',
};

function formatMonth(month: string): string {
  const [year, m] = month.split('-');
  return `${MONTH_NAMES[m] || m} ${year}`;
}

function formatMonthShort(month: string): string {
  const [year, m] = month.split('-');
  return `${(MONTH_NAMES[m] || m).slice(0, 3).toLowerCase()}/${year.slice(2)}`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function getWeekOfMonth(date: Date): number {
  return Math.ceil(date.getDate() / 7);
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatQty(quantity: number, unit: string): string {
  const n = unit === 'KG' ? quantity.toFixed(3) : String(quantity);
  return `${n} ${unit}`;
}

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function computeBalances(credits: CreditEntry[], receipts: Receipt[]): Map<string, CreditBalance> {
  const sorted = [...credits].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const result = new Map<string, CreditBalance>();
  let cardBalance = 0;

  sorted.forEach((credit, i) => {
    const from = new Date(credit.date).getTime();
    const to = i + 1 < sorted.length ? new Date(sorted[i + 1].date).getTime() : Infinity;

    const used = receipts
      .filter(r => {
        const t = new Date(r.issuedAt).getTime();
        return t >= from && t < to && r.paymentMethod === 'va';
      })
      .reduce((sum, r) => sum + r.total, 0);

    cardBalance += credit.amount - used;
    result.set(credit._id, { creditId: credit._id, used, remaining: credit.amount - used, cardBalance });
  });

  return result;
}

/** Saldo atual do cartão VA: acumulado após a recarga mais recente */
function currentCardBalance(credits: CreditEntry[], balances: Map<string, CreditBalance>): number | null {
  if (credits.length === 0) return null;
  const latest = credits.reduce((a, b) => (new Date(a.date) > new Date(b.date) ? a : b));
  return balances.get(latest._id)?.cardBalance ?? null;
}

function calcOptionDiff(r: CompareResult, opt: CompareOption): number | null {
  if (opt.price == null || opt.price <= 0) return null;
  if (!r.receiptPricePerUnit || !opt.pricePerUnit || r.receiptActualBase == null) return null;
  const ppuDiff = r.receiptPricePerUnit.value - opt.pricePerUnit.value;
  const label = r.receiptPricePerUnit.label;
  const divisor = label === '/kg' || label === '/L' ? 1000 : label === '/unid.' ? 1 : 100;
  return ppuDiff * (r.receiptActualBase / divisor);
}

function CompareSection({
  results, store, onClose, selections, onSelect,
}: {
  results: CompareResult[];
  store: Store;
  onClose: () => void;
  selections: number[];
  onSelect: (productIdx: number, optionIdx: number) => void;
}) {
  const foundCount = results.filter(r => r.options.length > 0).length;

  const diffs = results.map((r, i) => {
    const opt = r.options[selections[i] ?? 0];
    return opt ? calcOptionDiff(r, opt) : null;
  });

  const validDiffs = diffs.filter((d): d is number => d !== null);
  const totalDiff = validDiffs.length > 0 ? validDiffs.reduce((a, b) => a + b, 0) : null;
  const overpaidCount = validDiffs.filter(d => d > 0.01).length;

  return (
    <S.CompareSection>
      <S.CompareHeader>
        <span>Comparativo com {STORE_LABELS[store]} — {foundCount} de {results.length} encontrados</span>
        <S.CompareClear onClick={onClose}>× Fechar</S.CompareClear>
      </S.CompareHeader>

      {results.map((r, i) => {
        const selectedIdx = selections[i] ?? 0;
        const selectedOpt = r.options[selectedIdx];
        const diff = selectedOpt ? calcOptionDiff(r, selectedOpt) : null;

        return (
          <S.CompareCard key={i}>
            <S.CompareCardHeader>
              <S.CompareCardProduct>{r.receiptName}</S.CompareCardProduct>
              <S.CompareCardPrice>
                {formatBRL(r.receiptUnitPrice)}
                {r.receiptPricePerUnit && (
                  <span> · {formatBRL(r.receiptPricePerUnit.value)}{r.receiptPricePerUnit.label}</span>
                )}
              </S.CompareCardPrice>
            </S.CompareCardHeader>

            {r.options.length === 0 ? (
              <S.OptionEmpty>Nenhum produto encontrado</S.OptionEmpty>
            ) : (
              <S.OptionsList>
                {r.options.map((opt, j) => (
                  <S.OptionRow key={j} $selected={j === selectedIdx} onClick={() => onSelect(i, j)}>
                    <input
                      type="radio"
                      name={`opt-${store}-${i}`}
                      checked={j === selectedIdx}
                      onChange={() => onSelect(i, j)}
                    />
                    <S.OptionLabel>
                      {opt.link ? (
                        <a href={opt.link} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>
                          {opt.name}
                        </a>
                      ) : opt.name}
                    </S.OptionLabel>
                    <S.OptionPriceGroup>
                      <S.OptionPrice>{opt.price != null ? formatBRL(opt.price) : '—'}</S.OptionPrice>
                      {opt.pricePerUnit && (
                        <S.OptionPPU>{formatBRL(opt.pricePerUnit.value)}{opt.pricePerUnit.label}</S.OptionPPU>
                      )}
                    </S.OptionPriceGroup>
                  </S.OptionRow>
                ))}
              </S.OptionsList>
            )}

            {diff !== null && (
              <S.CompareDiffRow $positive={diff <= -0.01}>
                {diff > 0.01
                  ? `Pagou ${formatBRL(Math.abs(diff))} a mais`
                  : diff < -0.01
                  ? `Economizou ${formatBRL(Math.abs(diff))}`
                  : 'Preço igual'}
              </S.CompareDiffRow>
            )}
          </S.CompareCard>
        );
      })}

      {totalDiff !== null && (
        <S.CompareSummary $positive={totalDiff <= -0.01}>
          {overpaidCount > 0
            ? <>Em {overpaidCount} {overpaidCount === 1 ? 'item' : 'itens'} você pagou mais — diferença proporcional total: <strong>{formatBRL(Math.abs(totalDiff))}</strong> {totalDiff > 0.01 ? 'a mais' : 'a menos'} pelo que foi adquirido.</>
            : <>Nos itens selecionados, os preços pagos estão iguais ou menores que os do {STORE_LABELS[store]}.</>
          }
        </S.CompareSummary>
      )}
    </S.CompareSection>
  );
}

interface MonthPoint {
  month: string;
  label: string;
  total: number;
  count: number;
}

function buildMonthlyExpenses(receipts: Receipt[]): MonthPoint[] {
  const byMonth = new Map<string, { total: number; count: number }>();

  receipts.forEach(r => {
    const d = new Date(r.issuedAt);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const entry = byMonth.get(month) ?? { total: 0, count: 0 };
    byMonth.set(month, { total: entry.total + r.total, count: entry.count + 1 });
  });

  return [...byMonth.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, { total, count }]) => ({ month, label: formatMonthShort(month), total, count }));
}

function ExpensesTooltip({ active, payload }: { active?: boolean; payload?: { payload: MonthPoint }[] }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <S.ChartTooltip>
      <S.ChartTooltipLabel>{formatMonth(point.month)}</S.ChartTooltipLabel>
      <S.ChartTooltipValue>{formatBRL(point.total)}</S.ChartTooltipValue>
      <S.ChartTooltipMeta>{point.count} {point.count === 1 ? 'nota' : 'notas'}</S.ChartTooltipMeta>
    </S.ChartTooltip>
  );
}

function ExpensesChart({ data }: { data: MonthPoint[] }) {
  const average = data.reduce((sum, p) => sum + p.total, 0) / data.length;

  return (
    <S.ChartCard>
      <S.ChartHeader>
        <div>
          <S.ChartTitle>Despesas por mês</S.ChartTitle>
          <div><S.ChartSubtitle>{data.length} {data.length === 1 ? 'mês' : 'meses'} com notas registradas</S.ChartSubtitle></div>
        </div>
        <S.ChartAvg>Média: {formatBRL(average)}/mês</S.ChartAvg>
      </S.ChartHeader>

      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EDE7F5" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} height={28} />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748b' }}
            width={56}
            tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)}
          />
          <ReferenceLine y={average} stroke="#C05470" strokeDasharray="6 3" strokeOpacity={0.5} />
          <Tooltip content={<ExpensesTooltip />} cursor={{ stroke: '#DDD5EA' }} />
          <Line
            type="monotone"
            dataKey="total"
            stroke="#C05470"
            strokeWidth={2}
            dot={{ r: 4, fill: '#fff', stroke: '#C05470', strokeWidth: 2 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </S.ChartCard>
  );
}

function Purchases() {
  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState<ParsedReceipt | null>(null);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [credits, setCredits] = useState<CreditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [compareData, setCompareData] = useState<Record<string, CompareResult[]>>({});
  const [compareSelections, setCompareSelections] = useState<Record<string, number[]>>({});
  const [comparing, setComparing] = useState<string | null>(null);
  const [starredKeys, setStarredKeys] = useState<Set<string>>(new Set());
  const [starring, setStarring] = useState<string | null>(null);

  const [showManual, setShowManual] = useState(false);
  const [manualStore, setManualStore] = useState('COMPANHIA ZAFFARI COMERCIO E INDUSTRIA');
  const [manualDate, setManualDate] = useState(todayISO());
  const [manualItems, setManualItems] = useState<ManualItem[]>([{ name: '', price: '' }]);
  const [savingManual, setSavingManual] = useState(false);

  const [showCredit, setShowCredit] = useState(false);
  const [creditDesc, setCreditDesc] = useState('Vale Alimentação');
  const [creditDate, setCreditDate] = useState(todayISO());
  const [creditAmount, setCreditAmount] = useState('682');
  const [savingCredit, setSavingCredit] = useState(false);

  const [collapsedMonths, setCollapsedMonths] = useState<Set<string>>(new Set());

  useEffect(() => {
    async function load() {
      try {
        const [rData, cData] = await Promise.all([
          api.get<Receipt[]>('/api/receipts'),
          api.get<CreditEntry[]>('/api/credits'),
        ]);
        setReceipts(rData);
        setCredits(cData);
      } catch {
        setError('Erro ao carregar os dados.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Collapse past months after initial data load
  useEffect(() => {
    if (loading) return;
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const pastMonths = new Set<string>();
    [...receipts, ...credits].forEach(item => {
      const dateStr = 'issuedAt' in item ? item.issuedAt : item.date;
      const d = new Date(dateStr);
      const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (m < currentMonth) pastMonths.add(m);
    });
    setCollapsedMonths(pastMonths);
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggleMonth(month: string) {
    setCollapsedMonths(prev => {
      const next = new Set(prev);
      if (next.has(month)) next.delete(month);
      else next.add(month);
      return next;
    });
  }

  async function handleFetch(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setFetching(true);
    setError('');
    setPreview(null);
    try {
      setPreview(await api.post<ParsedReceipt>('/api/receipts/fetch', { url: url.trim() }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar a NF-e.');
    } finally {
      setFetching(false);
    }
  }

  async function handleSave() {
    if (!preview) return;
    setSaving(true);
    try {
      const saved = await api.post<Receipt>('/api/receipts', { ...preview, url: url.trim() });
      setReceipts(prev => [saved, ...prev]);
      setPreview(null);
      setUrl('');
    } catch {
      setError('Erro ao salvar a nota.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCompare(receipt: Receipt, store: Store) {
    const key = `${receipt._id}:${store}`;
    setComparing(key);
    setError('');
    try {
      const data = await api.post<CompareResult[]>('/api/receipts/compare', { products: receipt.products, store });
      setCompareData(prev => ({ ...prev, [key]: data }));
      setCompareSelections(prev => ({ ...prev, [key]: data.map(() => 0) }));
    } catch {
      setError(`Erro ao buscar preços do ${STORE_LABELS[store]}.`);
    } finally {
      setComparing(null);
    }
  }

  function clearCompare(key: string) {
    setCompareData(prev => { const n = { ...prev }; delete n[key]; return n; });
    setCompareSelections(prev => { const n = { ...prev }; delete n[key]; return n; });
  }

  async function handleStar(product: ReceiptProduct) {
    const key = `${product.name.toLowerCase()}:${formatQty(product.quantity, product.unit).toLowerCase()}`;
    if (starredKeys.has(key) || starring === key) return;
    setStarring(key);
    try {
      await api.post('/api/favorites', {
        food: product.name,
        quantity: formatQty(product.quantity, product.unit),
        source: 'manual',
        nutrients: [],
      });
      setStarredKeys(prev => new Set([...prev, key]));
    } catch { /* ignore */ } finally {
      setStarring(null);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.delete(`/api/receipts/${id}`);
      setReceipts(prev => prev.filter(r => r._id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch {
      setError('Erro ao remover a nota.');
    }
  }

  async function handleDeleteCredit(id: string) {
    try {
      await api.delete(`/api/credits/${id}`);
      setCredits(prev => prev.filter(c => c._id !== id));
    } catch {
      setError('Erro ao remover o crédito.');
    }
  }

  async function handlePaymentMethod(id: string, method: PaymentMethod) {
    setReceipts(prev => prev.map(r => r._id === id ? { ...r, paymentMethod: method } : r));
    try {
      await api.patch(`/api/receipts/${id}`, { paymentMethod: method });
    } catch { /* optimistic — ignore */ }
  }

  function updateManualItem(idx: number, field: keyof ManualItem, value: string) {
    setManualItems(prev => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  }

  function addManualItem() {
    setManualItems(prev => [...prev, { name: '', price: '' }]);
  }

  function removeManualItem(idx: number) {
    setManualItems(prev => prev.filter((_, i) => i !== idx));
  }

  const manualTotal = manualItems.reduce((sum, item) => {
    const v = parseFloat(item.price.replace(',', '.'));
    return sum + (isNaN(v) ? 0 : v);
  }, 0);

  async function handleSaveManual() {
    const validItems = manualItems.filter(item => item.name.trim() && parseFloat(item.price.replace(',', '.')) > 0);
    if (!validItems.length || !manualStore.trim() || !manualDate) return;

    setSavingManual(true);
    setError('');
    try {
      const issuedAt = new Date(manualDate + 'T12:00:00').toISOString();
      const products = validItems.map(item => {
        const price = parseFloat(item.price.replace(',', '.'));
        return { name: item.name.trim().toUpperCase(), quantity: 1, unit: 'UN', unitPrice: price, total: price };
      });
      const total = products.reduce((s, p) => s + p.total, 0);

      const saved = await api.post<Receipt>('/api/receipts', {
        url: '',
        store: { name: manualStore.trim().toUpperCase(), cnpj: '', address: '' },
        issuedAt,
        number: '',
        series: '',
        total,
        discount: 0,
        products,
      });
      setReceipts(prev => [saved, ...prev]);
      setShowManual(false);
      setManualItems([{ name: '', price: '' }]);
      setManualDate(todayISO());
    } catch {
      setError('Erro ao salvar a compra.');
    } finally {
      setSavingManual(false);
    }
  }

  async function handleSaveCredit() {
    const amount = parseFloat(creditAmount.replace(',', '.'));
    if (!amount || !creditDate) return;
    setSavingCredit(true);
    setError('');
    try {
      const saved = await api.post<CreditEntry>('/api/credits', {
        date: new Date(creditDate + 'T00:00:00').toISOString(),
        amount,
        description: creditDesc.trim() || 'Vale Alimentação',
      });
      setCredits(prev => [saved, ...prev]);
      setShowCredit(false);
      setCreditDate(todayISO());
    } catch {
      setError('Erro ao salvar o crédito.');
    } finally {
      setSavingCredit(false);
    }
  }

  // Build unified timeline
  const balanceMap = computeBalances(credits, receipts);

  type TimelineEvent =
    | { kind: 'receipt'; date: string; receipt: Receipt }
    | { kind: 'credit'; date: string; credit: CreditEntry; balance: CreditBalance };

  const allEvents: TimelineEvent[] = [
    ...receipts.map(r => ({ kind: 'receipt' as const, date: r.issuedAt, receipt: r })),
    ...credits.map(c => ({
      kind: 'credit' as const,
      date: c.date,
      credit: c,
      balance: balanceMap.get(c._id) ?? { creditId: c._id, used: 0, remaining: c.amount, cardBalance: c.amount },
    })),
  ];

  const eventsByMonth = allEvents.reduce<Record<string, TimelineEvent[]>>((acc, e) => {
    const d = new Date(e.date);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    acc[month] = [...(acc[month] || []), e];
    return acc;
  }, {});

  const months = Object.keys(eventsByMonth).sort().reverse();
  const cardBalance = currentCardBalance(credits, balanceMap);
  const latestCreditId = credits.length
    ? credits.reduce((a, b) => (new Date(a.date) > new Date(b.date) ? a : b))._id
    : null;

  const monthlyExpenses = buildMonthlyExpenses(receipts);

  return (
    <S.Container>
      <S.AddForm onSubmit={handleFetch}>
        <S.UrlInput
          placeholder="Cole o link do QR code, o link da SEFAZ-RS, ou os 44 dígitos da chave"
          value={url}
          onChange={e => setUrl(e.target.value)}
          type="url"
        />
        <S.FetchButton type="submit" disabled={fetching || !url.trim()}>
          {fetching ? 'Buscando...' : 'Buscar NF-e'}
        </S.FetchButton>
      </S.AddForm>

      <S.TogglesRow>
        <S.ManualToggle type="button" onClick={() => { setShowManual(v => !v); setShowCredit(false); setError(''); }}>
          {showManual ? '× Cancelar' : '+ Adicionar manualmente'}
        </S.ManualToggle>
        <S.CreditToggle type="button" onClick={() => { setShowCredit(v => !v); setShowManual(false); setError(''); }}>
          {showCredit ? '× Cancelar' : '+ Registrar crédito'}
        </S.CreditToggle>
      </S.TogglesRow>

      {cardBalance !== null && (
        <S.CardBalance $negative={cardBalance < 0}>
          <S.CardBalanceLabel>★ Saldo VA / iFood</S.CardBalanceLabel>
          <S.CardBalanceValue>{formatBRL(cardBalance)}</S.CardBalanceValue>
        </S.CardBalance>
      )}

      {showManual && (
        <S.ManualForm>
          <S.ManualRow>
            <S.ManualLabel>Loja</S.ManualLabel>
            <S.ManualInput
              value={manualStore}
              onChange={e => setManualStore(e.target.value)}
              placeholder="Nome da loja"
            />
          </S.ManualRow>
          <S.ManualRow>
            <S.ManualLabel>Data</S.ManualLabel>
            <S.ManualInput
              type="date"
              value={manualDate}
              onChange={e => setManualDate(e.target.value)}
            />
          </S.ManualRow>

          <S.ManualItemsHeader>
            <span>Produto</span>
            <span>Valor (R$)</span>
          </S.ManualItemsHeader>

          {manualItems.map((item, idx) => (
            <S.ManualItemRow key={idx}>
              <S.ManualItemName
                placeholder="Nome do produto"
                value={item.name}
                onChange={e => updateManualItem(idx, 'name', e.target.value)}
              />
              <S.ManualItemPrice
                placeholder="0,00"
                value={item.price}
                onChange={e => updateManualItem(idx, 'price', e.target.value)}
                inputMode="decimal"
              />
              {manualItems.length > 1 && (
                <S.ManualRemove type="button" onClick={() => removeManualItem(idx)}>×</S.ManualRemove>
              )}
            </S.ManualItemRow>
          ))}

          <S.ManualAddItem type="button" onClick={addManualItem}>+ Adicionar item</S.ManualAddItem>

          {manualTotal > 0 && (
            <S.ManualTotal>Total: {formatBRL(manualTotal)}</S.ManualTotal>
          )}

          <S.ManualActions>
            <S.CancelButton type="button" onClick={() => setShowManual(false)}>Cancelar</S.CancelButton>
            <S.SaveButton
              type="button"
              onClick={handleSaveManual}
              disabled={savingManual || manualTotal === 0 || !manualStore.trim()}
            >
              {savingManual ? 'Salvando...' : 'Salvar compra'}
            </S.SaveButton>
          </S.ManualActions>
        </S.ManualForm>
      )}

      {showCredit && (
        <S.CreditForm>
          <S.ManualRow>
            <S.ManualLabel>Tipo</S.ManualLabel>
            <S.ManualInput
              value={creditDesc}
              onChange={e => setCreditDesc(e.target.value)}
              placeholder="Vale Alimentação"
            />
          </S.ManualRow>
          <S.ManualRow>
            <S.ManualLabel>Data</S.ManualLabel>
            <S.ManualInput
              type="date"
              value={creditDate}
              onChange={e => setCreditDate(e.target.value)}
            />
          </S.ManualRow>
          <S.ManualRow>
            <S.ManualLabel>Valor</S.ManualLabel>
            <S.ManualInput
              value={creditAmount}
              onChange={e => setCreditAmount(e.target.value)}
              placeholder="682,00"
              inputMode="decimal"
            />
          </S.ManualRow>
          <S.ManualActions>
            <S.CancelButton type="button" onClick={() => setShowCredit(false)}>Cancelar</S.CancelButton>
            <S.CreditSaveButton
              type="button"
              onClick={handleSaveCredit}
              disabled={savingCredit || !creditAmount || !creditDate}
            >
              {savingCredit ? 'Salvando...' : 'Registrar crédito'}
            </S.CreditSaveButton>
          </S.ManualActions>
        </S.CreditForm>
      )}

      {error && <S.ErrorMsg>{error}</S.ErrorMsg>}

      {preview && (
        <S.PreviewCard>
          <S.PreviewHeader>
            <div>
              <S.PreviewTitle>{preview.store.name}</S.PreviewTitle>
              <S.PreviewMeta>{preview.store.address}</S.PreviewMeta>
              <S.PreviewMeta>
                {formatDate(preview.issuedAt)} · {preview.products.length} produtos
                {preview.number ? ` · Nº ${preview.number}` : ''}
              </S.PreviewMeta>
            </div>
            <S.PreviewTotal>{formatBRL(preview.total)}</S.PreviewTotal>
          </S.PreviewHeader>
          <S.PreviewActions>
            <S.CancelButton type="button" onClick={() => setPreview(null)}>
              Cancelar
            </S.CancelButton>
            <S.SaveButton onClick={handleSave} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar nota'}
            </S.SaveButton>
          </S.PreviewActions>
        </S.PreviewCard>
      )}

      {loading && <S.EmptyMsg>Carregando...</S.EmptyMsg>}

      {!loading && receipts.length === 0 && credits.length === 0 && !preview && (
        <S.EmptyMsg>Nenhuma nota salva. Cole a URL de uma NF-e acima para começar.</S.EmptyMsg>
      )}

      {monthlyExpenses.length > 0 && <ExpensesChart data={monthlyExpenses} />}

      {months.map(month => {
        const monthEvents = eventsByMonth[month];

        const byWeek = monthEvents.reduce<Record<number, TimelineEvent[]>>((acc, e) => {
          const w = getWeekOfMonth(new Date(e.date));
          acc[w] = [...(acc[w] || []), e];
          return acc;
        }, {});

        const weeksDesc = Object.keys(byWeek).map(Number).sort((a, b) => b - a);

        const isCollapsed = collapsedMonths.has(month);

        return (
          <S.MonthGroup key={month}>
            <S.MonthLabel onClick={() => toggleMonth(month)}>
              {formatMonth(month)}
              <S.MonthChevron $collapsed={isCollapsed}>▼</S.MonthChevron>
            </S.MonthLabel>
            {!isCollapsed && weeksDesc.map(week => {
              const weekEvents = [...byWeek[week]].sort(
                (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
              );
              const weekTotal = weekEvents
                .filter(e => e.kind === 'receipt')
                .reduce((sum, e) => sum + (e.kind === 'receipt' ? e.receipt.total : 0), 0);

              return (
                <S.WeekGroup key={week}>
                  <S.WeekLabel>Semana {week}</S.WeekLabel>

                  {weekEvents.map(event => {
                    if (event.kind === 'credit') {
                      const pct = Math.min(100, (event.balance.used / event.credit.amount) * 100);
                      const overdrawn = event.balance.remaining < 0;
                      return (
                        <S.ReceiptRow key={event.credit._id}>
                          <S.DateChip>{formatDateShort(event.credit.date)}</S.DateChip>
                          <S.CreditCard>
                            <S.CreditHeader>
                              <S.CreditIcon>★</S.CreditIcon>
                              <S.CreditInfo>
                                <S.CreditDescription>{event.credit.description}</S.CreditDescription>
                                <S.CreditBalanceText $overdrawn={overdrawn}>
                                  {overdrawn
                                    ? `Excedido ${formatBRL(Math.abs(event.balance.remaining))}`
                                    : `Saldo ${formatBRL(event.balance.remaining)}`
                                  }
                                  {' · '}gasto {formatBRL(event.balance.used)}
                                  {event.credit._id === latestCreditId && (
                                    <> · cartão {formatBRL(event.balance.cardBalance)}</>
                                  )}
                                </S.CreditBalanceText>
                              </S.CreditInfo>
                              <S.CreditAmount>+{formatBRL(event.credit.amount)}</S.CreditAmount>
                            </S.CreditHeader>
                            <S.CreditBarTrack>
                              <S.CreditBarFill $pct={pct} $overdrawn={overdrawn} />
                            </S.CreditBarTrack>
                            <S.CreditFooter>
                              <S.DeleteButton onClick={() => handleDeleteCredit(event.credit._id)}>
                                Remover ✕
                              </S.DeleteButton>
                            </S.CreditFooter>
                          </S.CreditCard>
                        </S.ReceiptRow>
                      );
                    }

                    const receipt = event.receipt;
                    const isOpen = expandedId === receipt._id;
                    return (
                      <S.ReceiptRow key={receipt._id}>
                        <S.DateChip>{formatDateShort(receipt.issuedAt)}</S.DateChip>
                        <S.ReceiptCard>
                          <S.ReceiptHeader onClick={() => setExpandedId(isOpen ? null : receipt._id)}>
                            <S.ReceiptIcon>🧾</S.ReceiptIcon>
                            <S.ReceiptInfo>
                              <S.ReceiptStore>{receipt.store.name}</S.ReceiptStore>
                              <S.ReceiptMeta>{receipt.products.length} itens</S.ReceiptMeta>
                            </S.ReceiptInfo>
                            <S.ReceiptRight>
                              <S.ReceiptTotal>{formatBRL(receipt.total)}</S.ReceiptTotal>
                              <S.ReceiptChevron $open={isOpen}>▼</S.ReceiptChevron>
                            </S.ReceiptRight>
                          </S.ReceiptHeader>

                          <S.PaymentRow onClick={e => e.stopPropagation()}>
                            {PAYMENT_METHODS.map(method => (
                              <S.PaymentOption key={method} $active={receipt.paymentMethod === method}>
                                <input
                                  type="radio"
                                  name={`pay-${receipt._id}`}
                                  checked={receipt.paymentMethod === method}
                                  onChange={() => {}}
                                  onClick={() => handlePaymentMethod(receipt._id, receipt.paymentMethod === method ? '' : method)}
                                />
                                {PAYMENT_LABELS[method]}
                              </S.PaymentOption>
                            ))}
                          </S.PaymentRow>

                          {receipt.url && (
                            <S.NFeLink href={receipt.url} target="_blank" rel="noopener noreferrer">
                              Ver NF-e ↗
                            </S.NFeLink>
                          )}

                          {isOpen && (
                            <S.ProductsPanel>
                              <S.ProductsTable>
                                <thead>
                                  <tr>
                                    <th>Produto</th>
                                    <th>Qtde.</th>
                                    <th>V. Unit.</th>
                                    <th>Total</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {receipt.products.map((p, i) => {
                                    const starKey = `${p.name.toLowerCase()}:${formatQty(p.quantity, p.unit).toLowerCase()}`;
                                    const isStarred = starredKeys.has(starKey);
                                    const isStarring = starring === starKey;
                                    return (
                                      <S.ProductRow key={i}>
                                        <td title={p.name}>
                                          <S.StarButton
                                            onClick={e => { e.stopPropagation(); handleStar(p); }}
                                            $starred={isStarred}
                                            disabled={isStarring}
                                            title={isStarred ? 'Já favoritado' : 'Salvar como favorito'}
                                          >
                                            {isStarred ? '★' : '☆'}
                                          </S.StarButton>
                                          {p.name}
                                          <S.ProductQtySub>{formatQty(p.quantity, p.unit)}</S.ProductQtySub>
                                        </td>
                                        <td>{formatQty(p.quantity, p.unit)}</td>
                                        <td>{formatBRL(p.unitPrice)}</td>
                                        <td>{formatBRL(p.total)}</td>
                                      </S.ProductRow>
                                    );
                                  })}
                                </tbody>
                              </S.ProductsTable>
                              <S.Totals>
                                {receipt.discount > 0 && (
                                  <S.TotalsRow>
                                    <span>Descontos</span>
                                    <span>− {formatBRL(receipt.discount)}</span>
                                  </S.TotalsRow>
                                )}
                                <S.TotalsRow>
                                  <span>Total pago</span>
                                  <span>{formatBRL(receipt.total)}</span>
                                </S.TotalsRow>
                              </S.Totals>
                              {(['atacadao', 'carrefour'] as Store[]).map(store => {
                                const key = `${receipt._id}:${store}`;
                                const data = compareData[key];
                                return data ? (
                                  <CompareSection
                                    key={store}
                                    store={store}
                                    results={data}
                                    onClose={() => clearCompare(key)}
                                    selections={compareSelections[key] ?? data.map(() => 0)}
                                    onSelect={(pi, oi) => setCompareSelections(prev => ({
                                      ...prev,
                                      [key]: (prev[key] ?? data.map(() => 0)).map((v, idx) => idx === pi ? oi : v),
                                    }))}
                                  />
                                ) : null;
                              })}
                              {(['atacadao', 'carrefour'] as Store[]).some(s => !compareData[`${receipt._id}:${s}`]) && (
                                <S.CompareBar>
                                  {(['atacadao', 'carrefour'] as Store[]).map(store => {
                                    const key = `${receipt._id}:${store}`;
                                    if (compareData[key]) return null;
                                    const isLoading = comparing === key;
                                    return (
                                      <S.CompareButton
                                        key={store}
                                        onClick={() => handleCompare(receipt, store)}
                                        disabled={!!comparing}
                                      >
                                        {isLoading
                                          ? `Buscando ${receipt.products.length} produtos…`
                                          : `Comparar com ${STORE_LABELS[store]}`}
                                      </S.CompareButton>
                                    );
                                  })}
                                </S.CompareBar>
                              )}

                              <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 16px 12px' }}>
                                <S.DeleteButton
                                  onClick={() => handleDelete(receipt._id)}
                                  title="Remover esta nota"
                                >
                                  Remover nota ✕
                                </S.DeleteButton>
                              </div>
                            </S.ProductsPanel>
                          )}
                        </S.ReceiptCard>
                      </S.ReceiptRow>
                    );
                  })}

                  {weekTotal > 0 && (
                    <S.WeekTotalRow>
                      <span>Total da semana</span>
                      <S.WeekTotalAmount>{formatBRL(weekTotal)}</S.WeekTotalAmount>
                    </S.WeekTotalRow>
                  )}
                </S.WeekGroup>
              );
            })}
          </S.MonthGroup>
        );
      })}

    </S.Container>
  );
}

export default Purchases;
