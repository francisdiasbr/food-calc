import { useEffect, useState } from 'react';
import SmartThings from '../SmartThings/index';
import * as S from './styles';

const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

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

type Store = 'atacadao' | 'carrefour';
const STORE_LABELS: Record<Store, string> = {
  atacadao: 'Atacadão',
  carrefour: 'Carrefour',
};

interface ParsedReceipt {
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

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function getISOWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatQty(quantity: number, unit: string): string {
  const n = unit === 'KG' ? quantity.toFixed(3) : String(quantity);
  return `${n} ${unit}`;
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

function Purchases() {
  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState<ParsedReceipt | null>(null);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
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

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${base}/api/receipts`);
        if (!res.ok) throw new Error('Failed to load');
        const data: Receipt[] = await res.json();
        setReceipts(data);
      } catch {
        setError('Erro ao carregar as notas.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleFetch(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setFetching(true);
    setError('');
    setPreview(null);
    try {
      const res = await fetch(`${base}/api/receipts/fetch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Falha ao buscar a NF-e.');
      }
      const data: ParsedReceipt = await res.json();
      setPreview(data);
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
      const res = await fetch(`${base}/api/receipts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...preview, url: url.trim() }),
      });
      if (!res.ok) throw new Error('Failed to save');
      const saved: Receipt = await res.json();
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
      const res = await fetch(`${base}/api/receipts/compare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: receipt.products, store }),
      });
      if (!res.ok) throw new Error('Failed');
      const data: CompareResult[] = await res.json();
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
      const res = await fetch(`${base}/api/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          food: product.name,
          quantity: formatQty(product.quantity, product.unit),
          source: 'manual',
          nutrients: [],
        }),
      });
      if (res.ok) setStarredKeys(prev => new Set([...prev, key]));
    } catch { /* ignore */ } finally {
      setStarring(null);
    }
  }

  async function handleDelete(id: string) {
    try {
      await fetch(`${base}/api/receipts/${id}`, { method: 'DELETE' });
      setReceipts(prev => prev.filter(r => r._id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch {
      setError('Erro ao remover a nota.');
    }
  }

  // Group by month
  const grouped = receipts.reduce<Record<string, Receipt[]>>((acc, r) => {
    acc[r.month] = [...(acc[r.month] || []), r];
    return acc;
  }, {});
  const months = Object.keys(grouped).sort().reverse();

  return (
    <S.Container>
      <SmartThings />
      <S.AddForm onSubmit={handleFetch}>
        <S.UrlInput
          placeholder="Cole a URL da NF-e aqui (dfe-portal.svrs.rs.gov.br/...)"
          value={url}
          onChange={e => setUrl(e.target.value)}
          type="url"
        />
        <S.FetchButton type="submit" disabled={fetching || !url.trim()}>
          {fetching ? 'Buscando...' : 'Buscar NF-e'}
        </S.FetchButton>
      </S.AddForm>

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

      {!loading && receipts.length === 0 && !preview && (
        <S.EmptyMsg>Nenhuma nota salva. Cole a URL de uma NF-e acima para começar.</S.EmptyMsg>
      )}

      {months.map(month => {
        const monthReceipts = grouped[month];

        const byWeek = monthReceipts.reduce<Record<number, Receipt[]>>((acc, r) => {
          const w = getISOWeek(new Date(r.issuedAt));
          acc[w] = [...(acc[w] || []), r];
          return acc;
        }, {});

        const weeksAsc = Object.keys(byWeek).map(Number).sort((a, b) => a - b);
        const weekSeq = Object.fromEntries(weeksAsc.map((w, i) => [w, i + 1]));
        const weeksDesc = [...weeksAsc].reverse();

        return (
          <S.MonthGroup key={month}>
            <S.MonthLabel>{formatMonth(month)}</S.MonthLabel>
            {weeksDesc.map(week => {
              const weekReceipts = [...byWeek[week]].sort(
                (a, b) => new Date(a.issuedAt).getTime() - new Date(b.issuedAt).getTime()
              );
              const weekTotal = weekReceipts.reduce((sum, r) => sum + r.total, 0);
              return (
                <S.WeekGroup key={week}>
                  <S.WeekLabel>Semana {weekSeq[week]}</S.WeekLabel>
                  {weekReceipts.map(receipt => {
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
                  <S.WeekTotalRow>
                    <span>Total da semana</span>
                    <S.WeekTotalAmount>{formatBRL(weekTotal)}</S.WeekTotalAmount>
                  </S.WeekTotalRow>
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
