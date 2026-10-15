import { isLocalId } from '../../../app/offline';
import QtySelect from '../../../component/QtySelect';
import { findNutrient } from '../../../nutrition/nutrients';
import { useDailyTracker } from '../../DailyTrackerContext';
import * as S from './styles';
import { DailyMealEntry } from '../../types';

interface Props {
  entry: DailyMealEntry;
  onDragEnd: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onRemove: () => void;
  onToggleSelect: () => void;
  selected: boolean;
}

/** Lançamento numa célula da grade: clique seleciona, arraste copia (Shift move), quantidade editável. */
export function GridEntry({ entry, onDragEnd, onDragStart, onRemove, onToggleSelect, selected }: Props) {
  const { qty } = useDailyTracker();
  const cal = findNutrient(entry.nutrients, 'calories');
  const editingQty = qty.editingId === entry._id;

  return (
    <S.GridEntry
      draggable={!editingQty}
      onClick={() => { if (!editingQty) onToggleSelect(); }}
      onDragEnd={onDragEnd}
      onDragStart={onDragStart}
      $selected={selected}
      title={`${entry.food} — ${entry.quantity}\nClique para selecionar, arraste para copiar, Shift+arraste para mover`}
    >
      <S.GridEntryRow>
        <S.GridEntryName>{isLocalId(entry._id) && '⏳ '}{entry.food}</S.GridEntryName>
        <S.GridEntryRemove onClick={(e) => { e.stopPropagation(); onRemove(); }} title="Remover">
          &times;
        </S.GridEntryRemove>
      </S.GridEntryRow>
      {editingQty ? (
        <div onClick={(e) => e.stopPropagation()}>
          <QtySelect onCancel={qty.cancel} onSelect={(value) => qty.submit(entry, value)} quantity={entry.quantity} />
          {qty.error && <S.EntryQtyError>{qty.error}</S.EntryQtyError>}
        </div>
      ) : (
        <S.GridEntryRow>
          <S.GridEntryQty
            onClick={(e) => { e.stopPropagation(); qty.start(entry._id); }}
            title="Clique para editar a quantidade"
          >
            {entry.quantity} &#9998;
          </S.GridEntryQty>
          {cal && <S.GridEntryCalories>{Math.round(cal.value)}</S.GridEntryCalories>}
        </S.GridEntryRow>
      )}
    </S.GridEntry>
  );
}
