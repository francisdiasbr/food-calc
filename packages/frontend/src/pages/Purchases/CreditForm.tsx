import { useState } from 'react';
import * as S from './styles';
import creditsService from '../../services/CreditsService';
import { todayISO } from '../../utils/date';
import { CreditEntry } from '../../types';
import { InlineFormProps } from './types';
import { parseDecimal } from './helpers';

export function CreditForm({ onCancel, onError, onSaved }: InlineFormProps<CreditEntry>) {
  const [creditDesc, setCreditDesc] = useState('Vale Alimentação');
  const [creditDate, setCreditDate] = useState(todayISO());
  const [creditAmount, setCreditAmount] = useState('682');
  const [savingCredit, setSavingCredit] = useState(false);

  async function handleSaveCredit() {
    const amount = parseDecimal(creditAmount);
    if (!amount || !creditDate) return;
    setSavingCredit(true);
    onError('');
    try {
      const saved = await creditsService.save(amount, creditDate, creditDesc);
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
          onChange={e => setCreditDesc(e.target.value)}
          placeholder="Vale Alimentação"
          value={creditDesc}
        />
      </S.ManualRow>
      <S.ManualRow>
        <S.ManualLabel>Data</S.ManualLabel>
        <S.ManualInput
          onChange={e => setCreditDate(e.target.value)}
          type="date"
          value={creditDate}
        />
      </S.ManualRow>
      <S.ManualRow>
        <S.ManualLabel>Valor</S.ManualLabel>
        <S.ManualInput
          inputMode="decimal"
          onChange={e => setCreditAmount(e.target.value)}
          placeholder="682,00"
          value={creditAmount}
        />
      </S.ManualRow>
      <S.ManualActions>
        <S.CancelButton onClick={onCancel} type="button">Cancelar</S.CancelButton>
        <S.CreditSaveButton
          disabled={savingCredit || !creditAmount || !creditDate}
          onClick={handleSaveCredit}
          type="button"
        >
          {savingCredit ? 'Salvando...' : 'Registrar crédito'}
        </S.CreditSaveButton>
      </S.ManualActions>
    </S.CreditForm>
  );
}
