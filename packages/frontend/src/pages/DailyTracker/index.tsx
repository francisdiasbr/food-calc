import { Fragment, useState, useEffect, useMemo, useRef } from 'react';
import { useDvMap } from '../../dv/DvContext';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../../utils/quantity';
import { sumNutrients, withCurrentDv } from '../../utils/nutrients';
import QtySelect from '../../components/QtySelect/index.js';
import NutrientTable from '../../components/NutrientTable/index';
import * as S from './styles';
import { type Period, PERIODS, PERIOD_LABELS } from './constants';
import { toISODate, todayISO, shiftDays } from '../../utils/date';
import { api } from '../../utils/api';
import { useFoodSuggestions } from '../../hooks/useFoodSuggestions';
import { DailyMealEntry, SuggestionItem } from '../../types';
import FoodAutocomplete from './FoodAutocomplete';
import { DayChart } from './DayChart';
import { useOffline } from '../../hooks/useOffline';
import { isLocalId } from '../../offline';

function formatDateLabel(dateStr: string): string {
  const today = todayISO();
  const yesterday = shiftDays(today, -1);
  if (dateStr === today) return 'Hoje';
  if (dateStr === yesterday) return 'Ontem';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

interface WeekDay {
  dateStr: string;
  name: string;
  num: number;
}

// Janela de 7 dias terminando no sábado da semana selecionada, ou hoje se antes disso
function getWeekWindow(selectedDate: string, today: string): WeekDay[] {
  const d = new Date(selectedDate + 'T12:00:00');
  const todayD = new Date(today + 'T12:00:00');
  const saturday = new Date(d);
  saturday.setDate(d.getDate() - d.getDay() + 6);
  const windowEnd = saturday <= todayD ? saturday : todayD;
  const windowStart = new Date(windowEnd);
  windowStart.setDate(windowEnd.getDate() - 6);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(windowStart);
    day.setDate(windowStart.getDate() + i);
    return { dateStr: toISODate(day), name: DAY_NAMES[day.getDay()], num: day.getDate() };
  });
}

function DailyTracker() {
  const dvMap = useDvMap();
  const [entries, setEntries] = useState<DailyMealEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [viewMode, setViewMode] = useState<'dia' | 'semana'>('semana');
  const [activeCell, setActiveCell] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const draggedRef = useRef<DailyMealEntry[]>([]);

  const suggestions = useFoodSuggestions();
  const { pending } = useOffline();
  const [editingQtyId, setEditingQtyId] = useState<string | null>(null);
  const [qtyError, setQtyError] = useState<string | null>(null);

  const today = todayISO();
  const isToday = selectedDate === today;

  const weekDays = useMemo(() => getWeekWindow(selectedDate, today), [selectedDate, today]);
  const weekStart = weekDays[0].dateStr;
  const weekEnd = weekDays[6].dateStr;

  // Busca a semana visível inteira; a visão diária filtra a data selecionada
  useEffect(() => {
    setLoadingEntries(true);
    setExpandedIds(new Set());
    const fetchEntries = async () => {
      try {
        setEntries(await api.get(`/api/daily-meals?from=${weekStart}&to=${weekEnd}`));
      } catch { setEntries([]); }
      finally { setLoadingEntries(false); }
    };
    fetchEntries();
  }, [weekStart, weekEnd]);

  // Fila esvaziada: os lançamentos provisórios viraram registros do servidor — recarrega
  const hadPending = useRef(false);
  useEffect(() => {
    if (pending > 0) hadPending.current = true;
    else if (hadPending.current) {
      hadPending.current = false;
      api.get<DailyMealEntry[]>(`/api/daily-meals?from=${weekStart}&to=${weekEnd}`).then(setEntries).catch(() => {});
    }
  }, [pending, weekStart, weekEnd]);

  const handleSelect = async (date: string, period: Period, item: SuggestionItem) => {
    setActiveCell(null);

    if (item.nutrients.length === 0) return;

    try {
      const saved = await api.post<DailyMealEntry>('/api/daily-meals', {
        date,
        period,
        food: item.name,
        quantity: item.quantity,
        source: item.type,
        nutrients: item.nutrients,
      });
      setEntries(prev => [...prev, saved]);
    } catch { /* ignore */ }
  };

  const handleRemove = async (id: string) => {
    try {
      await api.delete(`/api/daily-meals/${id}`);
      setEntries(prev => prev.filter(e => e._id !== id));
      setSelectedIds(prev => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch { /* ignore */ }
  };

  const toggleSelected = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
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

    try {
      if (move) {
        // Mover é atualizar a data/período do próprio documento, não recriá-lo
        const moved = await api.patch<DailyMealEntry[]>('/api/daily-meals/bulk', {
          ids: targets.map(e => e._id),
          date,
          period,
        });
        const byId = new Map(moved.map(e => [e._id, e]));
        setEntries(prev => prev.map(e => byId.get(e._id) ?? e));
      } else {
        const created = await api.post<DailyMealEntry[]>('/api/daily-meals/bulk', {
          entries: targets.map(e => ({
            date,
            period,
            food: e.food,
            quantity: e.quantity,
            source: e.source,
            nutrients: e.nutrients,
          })),
        });
        setEntries(prev => [...prev, ...created]);
      }
      setSelectedIds(new Set());
    } catch { /* ignore */ }
  };

  const handleQtySubmit = async (entry: DailyMealEntry, qty: string) => {
    const newQty = qty.trim();
    if (!newQty || newQty === entry.quantity) {
      setEditingQtyId(null);
      return;
    }

    const ratio = calcRatio(entry.quantity, newQty);
    if (ratio === 'incompatible') {
      setQtyError(incompatibleQuantityMessage(entry.quantity, newQty));
      return;
    }
    setQtyError(null);

    const newNutrients = ratio ? scaleNutrients(entry.nutrients, ratio) : entry.nutrients;

    try {
      const updated = await api.patch<DailyMealEntry>(`/api/daily-meals/${entry._id}`, {
        quantity: newQty, nutrients: newNutrients,
      });
      setEntries(prev => prev.map(e => e._id === entry._id ? updated : e));
    } catch { /* ignore */ }
    finally { setEditingQtyId(null); }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const dayEntries = useMemo(() => entries.filter(e => e.date === selectedDate), [entries, selectedDate]);

  // Compute totals (visão diária)
  const allNutrients = dayEntries.filter(e => e.nutrients.length > 0).map(e => e.nutrients);
  const dayTotals = allNutrients.length > 0 ? sumNutrients(allNutrients, dvMap) : [];
  const dayCalories = dayTotals.find(n => n.key === 'calories')?.value ?? 0;

  const entriesByPeriod = (period: Period) => dayEntries.filter(e => e.period === period);

  const entriesFor = (date: string, period: Period) =>
    entries.filter(e => e.date === date && e.period === period);

  const caloriesOf = (list: DailyMealEntry[]) => {
    const withNutrients = list.filter(e => e.nutrients.length > 0);
    if (withNutrients.length === 0) return 0;
    const merged = sumNutrients(withNutrients.map(e => e.nutrients), dvMap);
    return merged.find(n => n.key === 'calories')?.value ?? 0;
  };

  const periodCalories = (period: Period) => caloriesOf(entriesByPeriod(period));

  const TYPE_LABELS: Record<string, string> = { alimento: 'Alimento', 'refeição': 'Refeição', receita: 'Receita' };

  // Na visão semanal as setas andam de semana em semana
  const step = viewMode === 'dia' ? 1 : 7;
  const atLatest = viewMode === 'dia' ? isToday : weekEnd >= today;

  const goToPreviousDate = () => setSelectedDate(shiftDays(selectedDate, -step));

  const goToNextDate = () => {
    if (!atLatest) setSelectedDate(shiftDays(selectedDate, step));
  };

  const shortDate = (dateStr: string) => dateStr.split('-').reverse().slice(0, 2).join('/');
  const navLabel = viewMode === 'dia'
    ? formatDateLabel(selectedDate)
    : `${shortDate(weekStart)} – ${shortDate(weekEnd)}`;

  return (
    <S.Container>
      {/* View toggle */}
      <S.ViewToggle>
        <S.ViewToggleOption $active={viewMode === 'semana'} onClick={() => setViewMode('semana')}>
          Semana
        </S.ViewToggleOption>
        <S.ViewToggleOption $active={viewMode === 'dia'} onClick={() => setViewMode('dia')}>
          Dia
        </S.ViewToggleOption>
      </S.ViewToggle>

      {/* Date navigation */}
      <S.DateNav>
        <S.DateNavButton onClick={goToPreviousDate} title={viewMode === 'dia' ? 'Dia anterior' : 'Semana anterior'}>
          &#8249;
        </S.DateNavButton>
        <S.DateNavCenter>
          <S.DateNavLabel>{navLabel}</S.DateNavLabel>
          {!atLatest && (
            <S.DateNavToday onClick={() => setSelectedDate(todayISO())}>
              Ir para hoje
            </S.DateNavToday>
          )}
        </S.DateNavCenter>
        <S.DateNavButton onClick={goToNextDate} disabled={atLatest} title={viewMode === 'dia' ? 'Próximo dia' : 'Próxima semana'}>
          &#8250;
        </S.DateNavButton>
      </S.DateNav>

      {/* Week strip */}
      {viewMode === 'dia' && (
        <S.WeekStrip>
          {weekDays.map(({ dateStr, name, num }) => (
            <S.WeekDayBtn
              key={dateStr}
              $active={dateStr === selectedDate}
              $today={dateStr === today}
              onClick={() => setSelectedDate(dateStr)}
              title={dateStr}
            >
              <S.WeekDayName>{name}</S.WeekDayName>
              <S.WeekDayNum>{num}</S.WeekDayNum>
            </S.WeekDayBtn>
          ))}
        </S.WeekStrip>
      )}

      {/* Day total summary */}
      {viewMode === 'dia' && dayTotals.length > 0 && (
        <>
          <S.DaySummary>
            <S.DaySummaryTitle>Resumo do Dia</S.DaySummaryTitle>
            <S.DaySummaryCalories>{Math.round(dayCalories)} kcal</S.DaySummaryCalories>
          </S.DaySummary>

          {dayEntries.length > 0 && <DayChart dayEntries={dayEntries} dvMap={dvMap} />}
        </>
      )}

      {loadingEntries && <S.EmptyText>Carregando...</S.EmptyText>}

      {viewMode === 'dia' && PERIODS.map(period => {
        const periodEntries = entriesByPeriod(period);
        const pCal = periodCalories(period);

        return (
          <S.PeriodSection key={period}>
            <S.PeriodHeader>
              <S.PeriodTitle>{PERIOD_LABELS[period]}</S.PeriodTitle>
              {pCal > 0 && <S.PeriodCalories>{Math.round(pCal)} kcal</S.PeriodCalories>}
            </S.PeriodHeader>

            <FoodAutocomplete
              onSelect={(item) => handleSelect(selectedDate, period, item)}
              suggestions={suggestions}
            />

            {/* Entries list */}
            {periodEntries.length === 0 ? (
              <S.PeriodEmpty>Nenhum item adicionado.</S.PeriodEmpty>
            ) : (
              periodEntries.map(entry => {
                const cal = entry.nutrients.find(n => n.key === 'calories');
                const expanded = expandedIds.has(entry._id);
                return (
                  <S.EntryCard key={entry._id}>
                    <S.EntryHeader onClick={() => toggleExpand(entry._id)}>
                      <S.EntryName>{entry.food}</S.EntryName>
                      {isLocalId(entry._id) && <S.TypeBadge title="Guardado no aparelho; será enviado quando a conexão voltar">pendente</S.TypeBadge>}
                      {editingQtyId === entry._id ? (
                        <S.EntryQtyForm onClick={(e) => e.stopPropagation()} onSubmit={(e) => e.preventDefault()}>
                          <QtySelect
                            quantity={entry.quantity}
                            onSelect={(qty) => handleQtySubmit(entry, qty)}
                            onCancel={() => { setEditingQtyId(null); setQtyError(null); }}
                          />
                          {qtyError && <S.EntryQtyError>{qtyError}</S.EntryQtyError>}
                        </S.EntryQtyForm>
                      ) : (
                        <S.EntryQty
                          onClick={(e) => { e.stopPropagation(); setEditingQtyId(entry._id); setQtyError(null); }}
                          title="Clique para editar quantidade"
                        >
                          {entry.quantity} &#9998;
                        </S.EntryQty>
                      )}
                      {entry.source && <S.TypeBadge $type={entry.source}>{TYPE_LABELS[entry.source] || entry.source}</S.TypeBadge>}
                      {cal && <S.EntryCalories>{Math.round(cal.value)} kcal</S.EntryCalories>}
                      <S.RemoveButton
                        onClick={(e) => { e.stopPropagation(); handleRemove(entry._id); }}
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
              })
            )}
          </S.PeriodSection>
        );
      })}

      {/* Week grid: 4 períodos x 7 dias */}
      {viewMode === 'semana' && selectedIds.size > 0 && (
        <S.SelectionBar>
          <span>
            {selectedIds.size} {selectedIds.size === 1 ? 'item selecionado' : 'itens selecionados'}
          </span>
          <S.SelectionHint>Arraste para copiar o grupo em outro dia; Shift+arraste move</S.SelectionHint>
          <S.SelectionClear onClick={() => setSelectedIds(new Set())}>Limpar seleção</S.SelectionClear>
        </S.SelectionBar>
      )}

      {viewMode === 'semana' && (
        <S.WeekGrid>
          <S.GridCorner />
          {weekDays.map(({ dateStr, name, num }) => {
            const dCal = caloriesOf(entries.filter(e => e.date === dateStr));
            return (
              <S.GridDayHeader
                key={dateStr}
                $active={dateStr === selectedDate}
                $today={dateStr === today}
                onClick={() => { setSelectedDate(dateStr); setViewMode('dia'); }}
                title={`Abrir ${formatDateLabel(dateStr)}`}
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
                const cellEntries = entriesFor(dateStr, period);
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
                    {cellEntries.map(entry => {
                      const cal = entry.nutrients.find(n => n.key === 'calories');
                      const editingQty = editingQtyId === entry._id;
                      return (
                        <S.GridEntry
                          key={entry._id}
                          $selected={selectedIds.has(entry._id)}
                          draggable={!editingQty}
                          onClick={() => { if (!editingQty) toggleSelected(entry._id); }}
                          onDragEnd={handleDragEnd}
                          onDragStart={(e) => handleDragStart(e, entry)}
                          title={`${entry.food} — ${entry.quantity}\nClique para selecionar, arraste para copiar, Shift+arraste para mover`}
                        >
                          <S.GridEntryRow>
                            <S.GridEntryName>{isLocalId(entry._id) && '⏳ '}{entry.food}</S.GridEntryName>
                            <S.GridEntryRemove
                              onClick={(e) => { e.stopPropagation(); handleRemove(entry._id); }}
                              title="Remover"
                            >
                              &times;
                            </S.GridEntryRemove>
                          </S.GridEntryRow>
                          {editingQty ? (
                            <div onClick={(e) => e.stopPropagation()}>
                              <QtySelect
                                quantity={entry.quantity}
                                onSelect={(qty) => handleQtySubmit(entry, qty)}
                                onCancel={() => { setEditingQtyId(null); setQtyError(null); }}
                              />
                              {qtyError && <S.EntryQtyError>{qtyError}</S.EntryQtyError>}
                            </div>
                          ) : (
                            <S.GridEntryRow>
                              <S.GridEntryQty
                                onClick={(e) => { e.stopPropagation(); setEditingQtyId(entry._id); setQtyError(null); }}
                                title="Clique para editar a quantidade"
                              >
                                {entry.quantity} &#9998;
                              </S.GridEntryQty>
                              {cal && <S.GridEntryCalories>{Math.round(cal.value)}</S.GridEntryCalories>}
                            </S.GridEntryRow>
                          )}
                        </S.GridEntry>
                      );
                    })}
                    {activeCell === cellKey ? (
                      <FoodAutocomplete
                        autoFocus
                        onDismiss={() => setActiveCell(null)}
                        onSelect={(item) => handleSelect(dateStr, period, item)}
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
      )}

    </S.Container>
  );
}

export default DailyTracker;
