import { useState } from 'react';
import * as S from './styles';
import { api } from '../../utils/api';
import { todayISO } from '../../utils/date';
import { CreditEntry } from './types';

export function CreditForm({ onSaved, onError, onCancel }: { onCancel: () => void; onSaved: (saved: CreditEntry) => void; onError: (message: string) => void }) {
  const [creditDesc, setCreditDesc] = useState('Vale Alimentação');
  const [creditDate, setCreditDate] = useState(todayISO());
  const [creditAmount, setCreditAmount] = useState('682');
  const [savingCredit, setSavingCredit] = useState(false);

  async function handleSaveCredit() {
    const amount = parseFloat(creditAmount.replace(',', '.'));
    if (!amount || !creditDate) return;
    setSavingCredit(true);
    onError('');
    try {
      const saved = await api.post<CreditEntry>('/api/credits', {
        date: new Date(creditDate + 'T00:00:00').toISOString(),
        amount,
        description: creditDesc.trim() || 'Vale Alimentação',
      });
      onSaved(saved);
      setCreditDate(todayISO());
    } catch {
      onError('Erro ao salvar o crédito.');
    } finally {
      setSavingCredit(false);
    }
  }

  return (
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
        <S.CancelButton type="button" onClick={onCancel}>Cancelar</S.CancelButton>
        <S.CreditSaveButton
          type="button"
          onClick={handleSaveCredit}
          disabled={savingCredit || !creditAmount || !creditDate}
        >
          {savingCredit ? 'Salvando...' : 'Registrar crédito'}
        </S.CreditSaveButton>
      </S.ManualActions>
    </S.CreditForm>
  );
}
