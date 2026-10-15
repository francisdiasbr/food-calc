import { useNfe } from '../../NfeContext';
import { usePurchases } from '../../PurchasesContext';
import * as S from '../../styles';

/** Carregando, ou a orientação inicial quando não há notas, créditos nem NF-e em prévia. */
export function EmptyState() {
  const { credits, loading, receipts } = usePurchases();
  const { preview } = useNfe();

  if (loading) return <S.EmptyMsg>Carregando...</S.EmptyMsg>;
  if (receipts.length === 0 && credits.length === 0 && !preview) {
    return <S.EmptyMsg>Nenhuma nota salva. Cole a URL de uma NF-e acima para começar.</S.EmptyMsg>;
  }
  return null;
}
