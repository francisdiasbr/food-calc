import { useState } from 'react';
import { buildMonthlyExpenses, ExpensesChart } from './components/ExpensesChart';
import { CreditForm } from './components/CreditForm';
import { ManualReceiptForm } from './components/ManualReceiptForm';
import { MonthTimeline } from './components/MonthTimeline';
import { EmptyState } from './components/EmptyState';
import { NfeForm, NfePreview } from './components/NfeImport';
import { computeBalances, currentCardBalance, formatBRL } from './helpers';
import { NfeProvider } from './NfeContext';
import { PurchasesProvider, usePurchases } from './PurchasesContext';
import * as S from './styles';

/** Aba Compras (NFs): leitura de NF-e, cadastros manuais, saldo do vale e linha do tempo. */
function PurchasesPage() {
  const { addCredit, addReceipt, credits, error, receipts, setError } = usePurchases();
  const [showManual, setShowManual] = useState(false);
  const [showCredit, setShowCredit] = useState(false);

  const cardBalance = currentCardBalance(credits, computeBalances(credits, receipts));
  const monthlyExpenses = buildMonthlyExpenses(receipts);

  return (
    <S.Container>
      <NfeForm />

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
          onSaved={(saved) => { addReceipt(saved); setShowManual(false); }}
        />
      )}

      {showCredit && (
        <CreditForm
          onCancel={() => setShowCredit(false)}
          onError={setError}
          onSaved={(saved) => { addCredit(saved); setShowCredit(false); }}
        />
      )}

      {error && <S.ErrorMsg>{error}</S.ErrorMsg>}

      <NfePreview />

      <EmptyState />

      {monthlyExpenses.length > 0 && <ExpensesChart data={monthlyExpenses} />}

      <MonthTimeline />
    </S.Container>
  );
}

function Purchases() {
  return (
    <PurchasesProvider>
      <NfeProvider>
        <PurchasesPage />
      </NfeProvider>
    </PurchasesProvider>
  );
}

export default Purchases;
