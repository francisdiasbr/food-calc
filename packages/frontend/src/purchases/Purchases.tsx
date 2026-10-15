import { useEffect, useState } from 'react';
import { useLoadData } from '../app/hooks/useLoadData';
import * as S from './styles';
import receiptsService from './service/ReceiptsService';
import creditsService from './service/CreditsService';
import { errorMessage } from '../app/util/errors';
import favoritesService from '../favorites/service/FavoritesService';
import { monthKey } from '../app/util/date';
import { CompareResult, CreditBalance, CreditEntry, ParsedReceipt, PAYMENT_LABELS, PAYMENT_METHODS, PaymentMethod, Receipt, ReceiptProduct, Store, STORE_LABELS, STORES } from './types';
import { formatMonth, formatDate, formatDateShort, getWeekOfMonth, formatBRL, formatQty, computeBalances, currentCardBalance, latestCredit, productKey } from './helpers';
import { CompareSection } from './components/CompareSection';
import { buildMonthlyExpenses, ExpensesChart } from './components/ExpensesChart';
import { ManualReceiptForm } from './components/ManualReceiptForm';
import { CreditForm } from './components/CreditForm';

function Purchases() {
  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState<ParsedReceipt | null>(null);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [compareData, setCompareData] = useState<Record<string, CompareResult[]>>({});
  const [compareSelections, setCompareSelections] = useState<Record<string, number[]>>({});
  const [comparing, setComparing] = useState<string | null>(null);
  const [starredKeys, setStarredKeys] = useState<Set<string>>(new Set());
  const [starring, setStarring] = useState<string | null>(null);

  const [showManual, setShowManual] = useState(false);

  const [showCredit, setShowCredit] = useState(false);

  const [collapsedMonths, setCollapsedMonths] = useState<Set<string>>(new Set());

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

  // Collapse past months after initial data load
  useEffect(() => {
    if (loading) return;
    const now = new Date();
    const currentMonth = monthKey(now);
    const pastMonths = new Set<string>();
    [...receipts, ...credits].forEach(item => {
      const dateStr = 'issuedAt' in item ? item.issuedAt : item.date;
      const m = monthKey(new Date(dateStr));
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
      setPreview(await receiptsService.loadNfe(url));
    } catch (err: unknown) {
      setError(errorMessage(err, 'Erro ao buscar a NF-e.'));
    } finally {
      setFetching(false);
    }
  }

  async function handleSave() {
    if (!preview) return;
    setSaving(true);
    try {
      const saved = await receiptsService.saveNfe(preview, url);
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
      const data = await receiptsService.loadComparison(receipt.products, store);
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
    const key = productKey(product);
    if (starredKeys.has(key) || starring === key) return;
    setStarring(key);
    try {
      await favoritesService.saveFromProduct(product.name, formatQty(product.quantity, product.unit));
      setStarredKeys(prev => new Set([...prev, key]));
    } catch { /* ignore */ } finally {
      setStarring(null);
    }
  }

  async function handleDelete(id: string) {
    try {
      await receiptsService.remove(id);
      setReceipts(prev => prev.filter(r => r._id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch {
      setError('Erro ao remover a nota.');
    }
  }

  async function handleDeleteCredit(id: string) {
    try {
      await creditsService.remove(id);
      setCredits(prev => prev.filter(c => c._id !== id));
    } catch {
      setError('Erro ao remover o crédito.');
    }
  }

  async function handlePaymentMethod(id: string, method: PaymentMethod) {
    setReceipts(prev => prev.map(r => r._id === id ? { ...r, paymentMethod: method } : r));
    try {
      await receiptsService.updatePaymentMethod(id, method);
    } catch { /* optimistic — ignore */ }
  }

  // Build unified timeline
  const balanceMap = computeBalances(credits, receipts);

  type TimelineEvent =
    | { date: string; kind: 'receipt'; receipt: Receipt }
    | { balance: CreditBalance; credit: CreditEntry; date: string; kind: 'credit' };

  const allEvents: TimelineEvent[] = [
    ...receipts.map(r => ({ date: r.issuedAt, kind: 'receipt' as const, receipt: r })),
    ...credits.map(c => ({
      balance: balanceMap.get(c._id) ?? { cardBalance: c.amount, creditId: c._id, remaining: c.amount, used: 0 },
      credit: c,
      date: c.date,
      kind: 'credit' as const,
    })),
  ];

  const eventsByMonth = allEvents.reduce<Record<string, TimelineEvent[]>>((acc, e) => {
    const month = monthKey(new Date(e.date));
    acc[month] = [...(acc[month] || []), e];
    return acc;
  }, {});

  const months = Object.keys(eventsByMonth).sort().reverse();
  const cardBalance = currentCardBalance(credits, balanceMap);
  const latestCreditId = latestCredit(credits)?._id ?? null;

  const monthlyExpenses = buildMonthlyExpenses(receipts);

  return (
    <S.Container>
      <S.AddForm onSubmit={handleFetch}>
        <S.UrlInput
          onChange={e => setUrl(e.target.value)}
          placeholder="Cole o link do QR code, o link da SEFAZ-RS, ou os 44 dígitos da chave"
          type="url"
          value={url}
        />
        <S.FetchButton disabled={fetching || !url.trim()} type="submit">
          {fetching ? 'Buscando...' : 'Buscar NF-e'}
        </S.FetchButton>
      </S.AddForm>

      <S.TogglesRow>
        <S.ManualToggle onClick={() => { setShowManual(v => !v); setShowCredit(false); setError(''); }} type="button">
          {showManual ? '× Cancelar' : '+ Adicionar manualmente'}
        </S.ManualToggle>
        <S.CreditToggle onClick={() => { setShowCredit(v => !v); setShowManual(false); setError(''); }} type="button">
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
          onCancel={() => setShowManual(false)}
          onError={setError}
          onSaved={(saved) => { setReceipts(prev => [saved, ...prev]); setShowManual(false); }}
        />
      )}

      {showCredit && (
        <CreditForm
          onCancel={() => setShowCredit(false)}
          onError={setError}
          onSaved={(saved) => { setCredits(prev => [saved, ...prev]); setShowCredit(false); }}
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
            <S.CancelButton onClick={() => setPreview(null)} type="button">
              Cancelar
            </S.CancelButton>
            <S.SaveButton disabled={saving} onClick={handleSave}>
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
                              <S.CreditBarFill $overdrawn={overdrawn} $pct={pct} />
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
                                  checked={receipt.paymentMethod === method}
                                  name={`pay-${receipt._id}`}
                                  onChange={() => {}}
                                  onClick={() => handlePaymentMethod(receipt._id, receipt.paymentMethod === method ? '' : method)}
                                  type="radio"
                                />
                                {PAYMENT_LABELS[method]}
                              </S.PaymentOption>
                            ))}
                          </S.PaymentRow>

                          {receipt.url && (
                            <S.NFeLink href={receipt.url} rel="noopener noreferrer" target="_blank">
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
                                    const starKey = productKey(p);
                                    const isStarred = starredKeys.has(starKey);
                                    const isStarring = starring === starKey;
                                    return (
                                      <S.ProductRow key={i}>
                                        <td title={p.name}>
                                          <S.StarButton
                                            disabled={isStarring}
                                            onClick={e => { e.stopPropagation(); handleStar(p); }}
                                            $starred={isStarred}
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
                              {STORES.map(store => {
                                const key = `${receipt._id}:${store}`;
                                const data = compareData[key];
                                return data ? (
                                  <CompareSection
                                    key={store}
                                    onClose={() => clearCompare(key)}
                                    onSelect={(pi, oi) => setCompareSelections(prev => ({
                                      ...prev,
                                      [key]: (prev[key] ?? data.map(() => 0)).map((v, idx) => idx === pi ? oi : v),
                                    }))}
                                    results={data}
                                    selections={compareSelections[key] ?? data.map(() => 0)}
                                    store={store}
                                  />
                                ) : null;
                              })}
                              {STORES.some(s => !compareData[`${receipt._id}:${s}`]) && (
                                <S.CompareBar>
                                  {STORES.map(store => {
                                    const key = `${receipt._id}:${store}`;
                                    if (compareData[key]) return null;
                                    const isLoading = comparing === key;
                                    return (
                                      <S.CompareButton
                                        key={store}
                                        disabled={!!comparing}
                                        onClick={() => handleCompare(receipt, store)}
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
