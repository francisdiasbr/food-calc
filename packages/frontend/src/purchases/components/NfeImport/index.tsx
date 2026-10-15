import { formatBRL, formatDate } from '../../helpers';
import { usePurchases } from '../../PurchasesContext';
import * as S from './styles';

/** Campo da URL/chave da NF-e, no topo da tela. */
export function NfeForm() {
  const { nfe } = usePurchases();

  return (
    <S.AddForm onSubmit={(e) => { e.preventDefault(); nfe.fetch(); }}>
      <S.UrlInput
        onChange={e => nfe.setUrl(e.target.value)}
        placeholder="Cole o link do QR code, o link da SEFAZ-RS, ou os 44 dígitos da chave"
        type="url"
        value={nfe.url}
      />
      <S.FetchButton disabled={nfe.fetching || !nfe.url.trim()} type="submit">
        {nfe.fetching ? 'Buscando...' : 'Buscar NF-e'}
      </S.FetchButton>
    </S.AddForm>
  );
}

/** Prévia da NF-e lida, antes de salvar. */
export function NfePreview() {
  const { nfe } = usePurchases();
  const { preview } = nfe;
  if (!preview) return null;

  return (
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
        <S.CancelButton onClick={nfe.cancel} type="button">
          Cancelar
        </S.CancelButton>
        <S.SaveButton disabled={nfe.saving} onClick={nfe.save}>
          {nfe.saving ? 'Salvando...' : 'Salvar nota'}
        </S.SaveButton>
      </S.PreviewActions>
    </S.PreviewCard>
  );
}
