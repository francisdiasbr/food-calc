import { useState } from 'react';
import CustomSelect from '../../../component/CustomSelect';
import type { StockDraft } from '../../service/StockService';
import { STOCK_CATEGORIES } from '../../stock';
import * as S from './styles';
import { StockItem } from '../../types';

interface Props {
  /** Grava e devolve o item salvo, ou null se falhou (a tela mostra o erro). */
  onAdd: (draft: StockDraft) => Promise<StockItem | null>;
}

/** Formulário de inclusão: nome, quantidade, categoria, datas de compra e validade. */
export function AddStockForm({ onAdd }: Props) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [adding, setAdding] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !quantity.trim()) return;
    setAdding(true);
    try {
      const saved = await onAdd({ category, expiryDate, name, purchaseDate, quantity });
      if (!saved) return;
      setName('');
      setQuantity('');
      setCategory('');
      setPurchaseDate('');
      setExpiryDate('');
    } finally {
      setAdding(false);
    }
  };

  return (
    <S.AddForm onSubmit={handleSubmit}>
      <S.NameInput
        onChange={e => setName(e.target.value)}
        placeholder="Nome do item"
        required
        type="text"
        value={name}
      />
      <S.QtyInput
        onChange={e => setQuantity(e.target.value)}
        placeholder="Quantidade"
        required
        type="text"
        value={quantity}
      />
      <CustomSelect
        onChange={setCategory}
        options={STOCK_CATEGORIES.map(c => ({ label: c, value: c }))}
        placeholder="Categoria"
        value={category}
      />
      <S.DateField>
        Compra
        <S.DateInput
          onChange={e => setPurchaseDate(e.target.value)}
          type="date"
          value={purchaseDate}
        />
      </S.DateField>
      <S.DateField>
        Validade
        <S.DateInput
          onChange={e => setExpiryDate(e.target.value)}
          type="date"
          value={expiryDate}
        />
      </S.DateField>
      <S.AddButton disabled={adding || !name.trim() || !quantity.trim()} type="submit">
        + Adicionar
      </S.AddButton>
    </S.AddForm>
  );
}
