import { Fragment, useRef, useState } from 'react';
import { toggleInSet } from '../../../app/util/sets';
import { useDvMap } from '../../../profile/ProfileContext';
import { PERIOD_LABELS } from '../../constants';
import { useDailyTracker } from '../../DailyTrackerContext';
import * as S from './styles';
import { DailyMealEntry, type Period, PERIODS } from '../../types';
import { caloriesOf, formatDateLabel } from '../../week';
import FoodAutocomplete from '../FoodAutocomplete';
import { GridEntry } from './GridEntry';

/** Grade 4 períodos × 7 dias: seleção múltipla, arrastar para copiar (Shift move) e lançamento por célula. */
export function WeekGrid() {
  const dvMap = useDvMap();
  const { add, copyOrMove, entries, loading, remove, selectedDate, setSelectedDate, setViewMode, suggestions, today, weekDays } = useDailyTracker();
  const [activeCell, setActiveCell] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const draggedRef = useRef<DailyMealEntry[]>([]);

  const handleRemove = async (id: string) => {
    if (!(await remove(id))) return;
    setSelectedIds(prev => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  // Arrastar leva a seleção inteira; um item fora da seleção viaja sozinho
  const handleDragStart = (e: React.DragEvent, entry: DailyMealEntry) => {
    draggedRef.current = selectedIds.has(entry._id)
      ? entries.filter(item => selectedIds.has(item._id))
      : [entry];
    e.dataTransfer.effectAllowed = 'copyMove';
    e.dataTransfer.setData('text/plain', entry.food);
  };

  const handleDragEnd = () => {
    draggedRef.current = [];
    setDropTarget(null);
  };

  // Soltar duplica (o original fica onde estava); com Shift, move
  const handleDrop = async (date: string, period: Period, move: boolean) => {
    const dragged = draggedRef.current;
    draggedRef.current = [];
    setDropTarget(null);

    // Soltar na própria célula de origem não faria nada visível
    const targets = dragged.filter(e => !(e.date === date && e.period === period));
    if (targets.length === 0) return;
    if (await copyOrMove(targets, date, period, move)) setSelectedIds(new Set());
  };

  return (
    <>
      {loading && <S.EmptyText>Carregando...</S.EmptyText>}

      {selectedIds.size > 0 && (
        <S.SelectionBar>
          <span>
            {selectedIds.size} {selectedIds.size === 1 ? 'item selecionado' : 'itens selecionados'}
          </span>
          <S.SelectionHint>Arraste para copiar o grupo em outro dia; Shift+arraste move</S.SelectionHint>
          <S.SelectionClear onClick={() => setSelectedIds(new Set())}>Limpar seleção</S.SelectionClear>
        </S.SelectionBar>
      )}

      <S.WeekGrid>
        <S.GridCorner />
        {weekDays.map(({ dateStr, name, num }) => {
          const dCal = caloriesOf(entries.filter(e => e.date === dateStr), dvMap);
          return (
            <S.GridDayHeader
              key={dateStr}
              $active={dateStr === selectedDate}
              onClick={() => { setSelectedDate(dateStr); setViewMode('dia'); }}
              title={`Abrir ${formatDateLabel(dateStr)}`}
              $today={dateStr === today}
            >
              <S.GridDayName>{name}</S.GridDayName>
              <S.GridDayNum>{num}</S.GridDayNum>
              <S.GridDayCalories>{dCal > 0 ? `${Math.round(dCal)} kcal` : ''}</S.GridDayCalories>
            </S.GridDayHeader>
          );
        })}

        {PERIODS.map(period => (
          <Fragment key={period}>
            <S.GridPeriodLabel>{PERIOD_LABELS[period]}</S.GridPeriodLabel>
            {weekDays.map(({ dateStr }) => {
              const cellKey = `${dateStr}|${period}`;
              return (
                <S.GridCell
                  key={cellKey}
                  $active={activeCell === cellKey}
                  $dropTarget={dropTarget === cellKey}
                  onDragLeave={() => setDropTarget(t => (t === cellKey ? null : t))}
                  onDragOver={(e) => {
                    if (draggedRef.current.length === 0) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = e.shiftKey ? 'move' : 'copy';
                    setDropTarget(cellKey);
                  }}
                  onDrop={(e) => { e.preventDefault(); handleDrop(dateStr, period, e.shiftKey); }}
                >
                  {entries.filter(e => e.date === dateStr && e.period === period).map(entry => (
                    <GridEntry
                      key={entry._id}
                      entry={entry}
                      onDragEnd={handleDragEnd}
                      onDragStart={(e) => handleDragStart(e, entry)}
                      onRemove={() => handleRemove(entry._id)}
                      onToggleSelect={() => setSelectedIds(prev => toggleInSet(prev, entry._id))}
                      selected={selectedIds.has(entry._id)}
                    />
                  ))}
                  {activeCell === cellKey ? (
                    <FoodAutocomplete
                      autoFocus
                      onDismiss={() => setActiveCell(null)}
                      onSelect={(item) => { setActiveCell(null); add(dateStr, period, item); }}
                      placeholder="Buscar..."
                      suggestions={suggestions}
                      wideDropdown
                    />
                  ) : (
                    <S.GridAddButton onClick={() => setActiveCell(cellKey)} title="Adicionar alimento">
                      +
                    </S.GridAddButton>
                  )}
                </S.GridCell>
              );
            })}
          </Fragment>
        ))}
      </S.WeekGrid>
    </>
  );
}
