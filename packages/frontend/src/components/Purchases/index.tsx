import { useEffect, useState } from 'react';
import * as S from './styles';

const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface ReceiptProduct {
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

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

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatQty(quantity: number, unit: string): string {
  const n = unit === 'KG' ? quantity.toFixed(3) : String(quantity);
  return `${n} ${unit}`;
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

      {months.map(month => (
        <S.MonthGroup key={month}>
          <S.MonthLabel>{formatMonth(month)}</S.MonthLabel>
          {grouped[month].map(receipt => {
            const isOpen = expandedId === receipt._id;
            return (
              <S.ReceiptCard key={receipt._id}>
                <S.ReceiptHeader onClick={() => setExpandedId(isOpen ? null : receipt._id)}>
                  <S.ReceiptIcon>🧾</S.ReceiptIcon>
                  <S.ReceiptInfo>
                    <S.ReceiptStore>{receipt.store.name}</S.ReceiptStore>
                    <S.ReceiptMeta>
                      {formatDate(receipt.issuedAt)} · {receipt.products.length} itens
                    </S.ReceiptMeta>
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
                        {receipt.products.map((p, i) => (
                          <S.ProductRow key={i}>
                            <td title={p.name}>
                              {p.name}
                              <S.ProductQtySub>{formatQty(p.quantity, p.unit)}</S.ProductQtySub>
                            </td>
                            <td>{formatQty(p.quantity, p.unit)}</td>
                            <td>{formatBRL(p.unitPrice)}</td>
                            <td>{formatBRL(p.total)}</td>
                          </S.ProductRow>
                        ))}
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
            );
          })}
        </S.MonthGroup>
      ))}
    </S.Container>
  );
}

export default Purchases;
