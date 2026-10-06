import { useState } from 'react';
import * as S from './styles';
import { api } from '../../utils/api';
import { todayISO } from '../../utils/date';
import { Receipt, ManualItem } from './types';
import { formatBRL } from './helpers';

export function ManualReceiptForm({ onSaved, onError, onCancel }: { onCancel: () => void; onSaved: (saved: Receipt) => void; onError: (message: string) => void }) {
  const [manualStore, setManualStore] = useState('COMPANHIA ZAFFARI COMERCIO E INDUSTRIA');
  const [manualDate, setManualDate] = useState(todayISO());
  const [manualItems, setManualItems] = useState<ManualItem[]>([{ name: '', price: '' }]);
  const [savingManual, setSavingManual] = useState(false);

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
    onError('');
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
      onSaved(saved);
      setManualItems([{ name: '', price: '' }]);
      setManualDate(todayISO());
    } catch {
      onError('Erro ao salvar a compra.');
    } finally {
      setSavingManual(false);
    }
  }

  return (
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
        <S.CancelButton type="button" onClick={onCancel}>Cancelar</S.CancelButton>
        <S.SaveButton
          type="button"
          onClick={handleSaveManual}
          disabled={savingManual || manualTotal === 0 || !manualStore.trim()}
        >
          {savingManual ? 'Salvando...' : 'Salvar compra'}
        </S.SaveButton>
      </S.ManualActions>
    </S.ManualForm>
  );
}
