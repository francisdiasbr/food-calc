import { useEffect, useState } from 'react';
import * as S from './styles';
import { api } from '../../utils/api';
import { monthKey } from '../../utils/date';
import { ReceiptProduct, CompareResult, PaymentMethod, PAYMENT_METHODS, PAYMENT_LABELS, Store, STORE_LABELS, ParsedReceipt, Receipt, CreditEntry, CreditBalance } from './types';
import { formatMonth, formatDate, formatDateShort, getWeekOfMonth, formatBRL, formatQty, computeBalances, currentCardBalance } from './helpers';
import { CompareSection } from './CompareSection';
import { buildMonthlyExpenses, ExpensesChart } from './ExpensesChart';
import { ManualReceiptForm } from './ManualReceiptForm';
import { CreditForm } from './CreditForm';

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

  const [showCredit, setShowCredit] = useState(false);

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
    const currentMonth = monthKey(now);
    const pastMonths = new Set<string>();
    [...receipts, ...credits].forEach(item => {
      const dateStr = 'issuedAt' in item ? item.issuedAt : item.date;
      const d = new Date(dateStr);
      const m = monthKey(d);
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
    const month = monthKey(d);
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
        <ManualReceiptForm
          onSaved={(saved) => { setReceipts(prev => [saved, ...prev]); setShowManual(false); }}
          onError={setError}
          onCancel={() => setShowManual(false)}
        />
      )}

      {showCredit && (
        <CreditForm
          onSaved={(saved) => { setCredits(prev => [saved, ...prev]); setShowCredit(false); }}
          onError={setError}
          onCancel={() => setShowCredit(false)}
        />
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
