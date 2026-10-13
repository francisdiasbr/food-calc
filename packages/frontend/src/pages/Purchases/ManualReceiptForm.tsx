import { useState } from 'react';
import * as S from './styles';
import { api } from '../../utils/api';
import { todayISO } from '../../utils/date';
import { Receipt, ManualItem, InlineFormProps } from './types';
import { formatBRL, parseDecimal } from './helpers';

const EMPTY_ITEM: ManualItem = { name: '', price: '' };

export function ManualReceiptForm({ onCancel, onError, onSaved }: InlineFormProps<Receipt>) {
  const [manualStore, setManualStore] = useState('COMPANHIA ZAFFARI COMERCIO E INDUSTRIA');
  const [manualDate, setManualDate] = useState(todayISO());
  const [manualItems, setManualItems] = useState<ManualItem[]>([EMPTY_ITEM]);
  const [savingManual, setSavingManual] = useState(false);

  function updateManualItem(idx: number, field: keyof ManualItem, value: string) {
    setManualItems(prev => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  }

  function addManualItem() {
    setManualItems(prev => [...prev, EMPTY_ITEM]);
  }

  function removeManualItem(idx: number) {
    setManualItems(prev => prev.filter((_, i) => i !== idx));
  }

  const manualTotal = manualItems.reduce((sum, item) => {
    const v = parseDecimal(item.price);
    return sum + (isNaN(v) ? 0 : v);
  }, 0);

  async function handleSaveManual() {
    const validItems = manualItems.filter(item => item.name.trim() && parseDecimal(item.price) > 0);
    if (!validItems.length || !manualStore.trim() || !manualDate) return;

    setSavingManual(true);
    onError('');
    try {
      const issuedAt = new Date(manualDate + 'T12:00:00').toISOString();
      const products = validItems.map(item => {
        const price = parseDecimal(item.price);
        return { name: item.name.trim().toUpperCase(), quantity: 1, total: price, unit: 'UN', unitPrice: price };
      });
      const total = products.reduce((s, p) => s + p.total, 0);

      const saved = await api.post<Receipt>('/api/receipts', {
        discount: 0,
        issuedAt,
        number: '',
        products,
        series: '',
        store: { address: '', cnpj: '', name: manualStore.trim().toUpperCase() },
        total,
        url: '',
      });
      onSaved(saved);
      setManualItems([EMPTY_ITEM]);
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
          onChange={e => setManualStore(e.target.value)}
          placeholder="Nome da loja"
          value={manualStore}
        />
      </S.ManualRow>
      <S.ManualRow>
        <S.ManualLabel>Data</S.ManualLabel>
        <S.ManualInput
          onChange={e => setManualDate(e.target.value)}
          type="date"
          value={manualDate}
        />
      </S.ManualRow>

      <S.ManualItemsHeader>
        <span>Produto</span>
        <span>Valor (R$)</span>
      </S.ManualItemsHeader>

      {manualItems.map((item, idx) => (
        <S.ManualItemRow key={idx}>
          <S.ManualItemName
            onChange={e => updateManualItem(idx, 'name', e.target.value)}
            placeholder="Nome do produto"
            value={item.name}
          />
          <S.ManualItemPrice
            inputMode="decimal"
            onChange={e => updateManualItem(idx, 'price', e.target.value)}
            placeholder="0,00"
            value={item.price}
          />
          {manualItems.length > 1 && (
            <S.ManualRemove onClick={() => removeManualItem(idx)} type="button">×</S.ManualRemove>
          )}
        </S.ManualItemRow>
      ))}

      <S.ManualAddItem onClick={addManualItem} type="button">+ Adicionar item</S.ManualAddItem>

      {manualTotal > 0 && (
        <S.ManualTotal>Total: {formatBRL(manualTotal)}</S.ManualTotal>
      )}

      <S.ManualActions>
        <S.CancelButton onClick={onCancel} type="button">Cancelar</S.CancelButton>
        <S.SaveButton
          disabled={savingManual || manualTotal === 0 || !manualStore.trim()}
          onClick={handleSaveManual}
          type="button"
        >
          {savingManual ? 'Salvando...' : 'Salvar compra'}
        </S.SaveButton>
      </S.ManualActions>
    </S.ManualForm>
  );
}
