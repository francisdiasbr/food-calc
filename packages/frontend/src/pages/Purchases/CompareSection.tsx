import * as S from './styles';
import { CompareResult, Store } from '../../types';
import { STORE_LABELS } from './types';
import { formatBRL, calcOptionDiff } from './helpers';

interface CompareSectionProps {
  onClose: () => void;
  onSelect: (productIdx: number, optionIdx: number) => void;
  results: CompareResult[];
  selections: number[];
  store: Store;
}

export function CompareSection({
  onClose, onSelect, results, selections, store,
}: CompareSectionProps) {
  const foundCount = results.filter(r => r.options.length > 0).length;

  const diffs = results.map((r, i) => {
    const opt = r.options[selections[i] ?? 0];
    return opt ? calcOptionDiff(r, opt) : null;
  });

  const validDiffs = diffs.filter((d): d is number => d !== null);
  const totalDiff = validDiffs.length > 0 ? validDiffs.reduce((a, b) => a + b, 0) : null;
  const overpaidCount = validDiffs.filter(d => d > 0.01).length;

  return (
    <S.CompareSection>
      <S.CompareHeader>
        <span>Comparativo com {STORE_LABELS[store]} — {foundCount} de {results.length} encontrados</span>
        <S.CompareClear onClick={onClose}>× Fechar</S.CompareClear>
      </S.CompareHeader>

      {results.map((r, i) => {
        const selectedIdx = selections[i] ?? 0;
        const diff = diffs[i];

        return (
          <S.CompareCard key={i}>
            <S.CompareCardHeader>
              <S.CompareCardProduct>{r.receiptName}</S.CompareCardProduct>
              <S.CompareCardPrice>
                {formatBRL(r.receiptUnitPrice)}
                {r.receiptPricePerUnit && (
                  <span> · {formatBRL(r.receiptPricePerUnit.value)}{r.receiptPricePerUnit.label}</span>
                )}
              </S.CompareCardPrice>
            </S.CompareCardHeader>

            {r.options.length === 0 ? (
              <S.OptionEmpty>Nenhum produto encontrado</S.OptionEmpty>
            ) : (
              <S.OptionsList>
                {r.options.map((opt, j) => (
                  <S.OptionRow key={j} onClick={() => onSelect(i, j)} $selected={j === selectedIdx}>
                    <input
                      checked={j === selectedIdx}
                      name={`opt-${store}-${i}`}
                      onChange={() => onSelect(i, j)}
                      type="radio"
                    />
                    <S.OptionLabel>
                      {opt.link ? (
                        <a href={opt.link} onClick={e => e.stopPropagation()} rel="noopener noreferrer" target="_blank">
                          {opt.name}
                        </a>
                      ) : opt.name}
                    </S.OptionLabel>
                    <S.OptionPriceGroup>
                      <S.OptionPrice>{opt.price != null ? formatBRL(opt.price) : '—'}</S.OptionPrice>
                      {opt.pricePerUnit && (
                        <S.OptionPPU>{formatBRL(opt.pricePerUnit.value)}{opt.pricePerUnit.label}</S.OptionPPU>
                      )}
                    </S.OptionPriceGroup>
                  </S.OptionRow>
                ))}
              </S.OptionsList>
            )}

            {diff !== null && (
              <S.CompareDiffRow $positive={diff <= -0.01}>
                {diff > 0.01
                  ? `Pagou ${formatBRL(Math.abs(diff))} a mais`
                  : diff < -0.01
                  ? `Economizou ${formatBRL(Math.abs(diff))}`
                  : 'Preço igual'}
              </S.CompareDiffRow>
            )}
          </S.CompareCard>
        );
      })}

      {totalDiff !== null && (
        <S.CompareSummary $positive={totalDiff <= -0.01}>
          {overpaidCount > 0
            ? <>Em {overpaidCount} {overpaidCount === 1 ? 'item' : 'itens'} você pagou mais — diferença proporcional total: <strong>{formatBRL(Math.abs(totalDiff))}</strong> {totalDiff > 0.01 ? 'a mais' : 'a menos'} pelo que foi adquirido.</>
            : <>Nos itens selecionados, os preços pagos estão iguais ou menores que os do {STORE_LABELS[store]}.</>
          }
        </S.CompareSummary>
      )}
    </S.CompareSection>
  );
}
