import { isLocalId } from '../../../app/offline';
import NutrientTable from '../../../component/NutrientTable';
import QtySelect from '../../../component/QtySelect';
import { findNutrient, withCurrentDv } from '../../../nutrition/nutrients';
import { useDvMap } from '../../../profile/ProfileContext';
import { typeLabel } from '../../constants';
import { useDailyTracker } from '../../DailyTrackerContext';
import * as S from './styles';
import { DailyMealEntry } from '../../types';

interface Props {
  entry: DailyMealEntry;
  expanded: boolean;
  onToggle: () => void;
}

/** Lançamento na visão do dia: quantidade editável, origem, calorias e tabela de nutrientes ao expandir. */
export function DayEntry({ entry, expanded, onToggle }: Props) {
  const dvMap = useDvMap();
  const { qty, remove } = useDailyTracker();
  const cal = findNutrient(entry.nutrients, 'calories');

  return (
    <S.EntryCard>
      <S.EntryHeader onClick={onToggle}>
        <S.EntryName>{entry.food}</S.EntryName>
        {isLocalId(entry._id) && <S.TypeBadge title="Guardado no aparelho; será enviado quando a conexão voltar">pendente</S.TypeBadge>}
        {qty.editingId === entry._id ? (
          <S.EntryQtyForm onClick={(e) => e.stopPropagation()} onSubmit={(e) => e.preventDefault()}>
            <QtySelect onCancel={qty.cancel} onSelect={(value) => qty.submit(entry, value)} quantity={entry.quantity} />
            {qty.error && <S.EntryQtyError>{qty.error}</S.EntryQtyError>}
          </S.EntryQtyForm>
        ) : (
          <S.EntryQty
            onClick={(e) => { e.stopPropagation(); qty.start(entry._id); }}
            title="Clique para editar quantidade"
          >
            {entry.quantity} &#9998;
          </S.EntryQty>
        )}
        {entry.source && <S.TypeBadge $type={entry.source}>{typeLabel(entry.source)}</S.TypeBadge>}
        {cal && <S.EntryCalories>{Math.round(cal.value)} kcal</S.EntryCalories>}
        <S.RemoveButton
          onClick={(e) => { e.stopPropagation(); remove(entry._id); }}
          title="Remover"
        >
          &times;
        </S.RemoveButton>
        <S.ChevronIcon $expanded={expanded}>&#9660;</S.ChevronIcon>
      </S.EntryHeader>
      <S.ExpandedContent $expanded={expanded}>
        <S.NutritionCardBody>
          {/* Percentual pelo dv do perfil, igual à Home — o gravado no lançamento é o padrão da FDA */}
          <NutrientTable nutrients={withCurrentDv(entry.nutrients, dvMap)} />
        </S.NutritionCardBody>
      </S.ExpandedContent>
    </S.EntryCard>
  );
}
