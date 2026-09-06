import { Fragment, useState, useEffect, useMemo, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { Nutrient } from '../../types';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import { useDvMap } from '../../dv/DvContext';
import { calcRatio, incompatibleQuantityMessage, scaleNutrients } from '../../utils/quantity';
import { sumNutrients } from '../../utils/nutrients';
import QtySelect from '../../components/QtySelect/index.js';
import * as S from './styles';
import { type Period, PERIODS, PERIOD_LABELS, MACRO_KEYS, VITAMIN_KEYS, MINERAL_KEYS } from './constants';
import { api } from '../../utils/api';
import { fetchFoodSuggestions, SuggestionItem } from '../../utils/foodSuggestions';
import FoodAutocomplete from './FoodAutocomplete';

const NUTRIENT_ORDER = new Map(NUTRIENT_DEFS.map((d, i) => [d.key, i]));

interface DailyMealEntry {
  _id: string;
  date: string;
  period: Period;
  food: string;
  quantity: string;
  source?: string;
  nutrients: Nutrient[];
}

const boldKeys = new Set(['water', 'protein', 'carbs', 'fat', 'sodium']);
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'omega3', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);
const redKeys = new Set(['fat', 'saturatedFat', 'transFat', 'sugar', 'addedSugar']);
const vitaminKeys = new Set(['vitaminA', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB5', 'vitaminB6', 'vitaminB7', 'vitaminB8', 'vitaminB9', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 'folateFood', 'folicAcid']);

const formatValue = (n: Nutrient) => {
  if (n.key === 'calories') return String(Math.round(n.value));
  if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
  return `${Math.round(n.value)} ${n.unit}`;
};

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getTodayDate(): string {
  return toDateStr(new Date());
}

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return toDateStr(d);
}

function formatDateLabel(dateStr: string): string {
  const today = getTodayDate();
  const yesterday = shiftDate(today, -1);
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
    return { dateStr: toDateStr(day), name: DAY_NAMES[day.getDay()], num: day.getDate() };
  });
}

let suggestionsCache: SuggestionItem[] | null = null;

function DailyTracker() {
  const dvMap = useDvMap();
  const [entries, setEntries] = useState<DailyMealEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [viewMode, setViewMode] = useState<'dia' | 'semana'>('semana');
  const [activeCell, setActiveCell] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const draggedRef = useRef<DailyMealEntry[]>([]);

  const [suggestions, setSuggestions] = useState<SuggestionItem[]>(suggestionsCache ?? []);
  const [chartMode, setChartMode] = useState<'macros' | 'vitaminas' | 'minerais'>('macros');
  const [editingQtyId, setEditingQtyId] = useState<string | null>(null);
  const [qtyError, setQtyError] = useState<string | null>(null);
  const [editQtyValue, setEditQtyValue] = useState('');

  const today = getTodayDate();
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

  // Fetch suggestions on mount; invalidate cache on unmount so new meals/recipes appear
  useEffect(() => {
    if (suggestionsCache) {
      setSuggestions(suggestionsCache);
      return () => { suggestionsCache = null; };
    }
    fetchFoodSuggestions().then(items => {
      suggestionsCache = items;
      setSuggestions(items);
    });
    return () => { suggestionsCache = null; };
  }, []);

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

  const handleQtySubmit = async (entry: DailyMealEntry, override?: string) => {
    const newQty = (override ?? editQtyValue).trim();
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

  const goToPreviousDate = () => setSelectedDate(shiftDate(selectedDate, -step));

  const goToNextDate = () => {
    if (!atLatest) setSelectedDate(shiftDate(selectedDate, step));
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
            <S.DateNavToday onClick={() => setSelectedDate(getTodayDate())}>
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

          {/* Nutrient chart — cumulative line */}
          {dayEntries.length > 0 && (() => {
            const nutrientKeys = chartMode === 'macros' ? MACRO_KEYS : chartMode === 'vitaminas' ? VITAMIN_KEYS : MINERAL_KEYS;

            // Build cumulative data grouped by meal period (Manhã → Tarde → Noite)
            const accumulator: Record<string, number> = {};
            for (const nk of nutrientKeys) accumulator[nk.key] = 0;

            // Origin at 0 + all 3 periods; periods without data have null values
            const zeroRow: Record<string, string | number | null> = { name: '' };
            for (const nk of nutrientKeys) zeroRow[nk.key] = 0;
            const chartData: Record<string, string | number | null>[] = [zeroRow];
            for (const period of PERIODS) {
              const periodEntries = dayEntries.filter(e => e.period === period && e.nutrients.length > 0);
              const hasData = periodEntries.length > 0;
              if (hasData) {
                for (const e of periodEntries) {
                  for (const nk of nutrientKeys) {
                    const n = e.nutrients.find(nu => nu.key === nk.key);
                    const dv = dvMap[nk.key] ?? 0;
                    if (n && dv > 0) {
                      accumulator[nk.key] += (n.value / dv) * 100;
                    }
                  }
                }
              }
              const row: Record<string, string | number | null> = { name: PERIOD_LABELS[period] };
              for (const nk of nutrientKeys) {
                row[nk.key] = hasData ? Math.round(accumulator[nk.key]) : null;
              }
              chartData.push(row);
            }

            return (
              <S.ChartSection>
                <S.ChartHeader>
                  <S.ChartTitle>% Valor Diário (acumulado)</S.ChartTitle>
                  <S.ChartToggle>
                    <S.ChartToggleOption
                      $active={chartMode === 'macros'}
                      onClick={() => setChartMode('macros')}
                    >
                      Macros
                    </S.ChartToggleOption>
                    <S.ChartToggleOption
                      $active={chartMode === 'vitaminas'}
                      onClick={() => setChartMode('vitaminas')}
                    >
                      Vitaminas
                    </S.ChartToggleOption>
                    <S.ChartToggleOption
                      $active={chartMode === 'minerais'}
                      onClick={() => setChartMode('minerais')}
                    >
                      Minerais
                    </S.ChartToggleOption>
                  </S.ChartToggle>
                </S.ChartHeader>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={chartData} margin={{ top: 8, right: 24, bottom: 4, left: -12 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      interval={0}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      tickFormatter={(v: number) => `${v}%`}
                    />
                    <ReferenceLine y={50}  stroke="#ef4444" strokeDasharray="6 3" label={{ value: '50%',  fill: '#ef4444', fontSize: 11, position: 'right' }} />
                    <ReferenceLine y={100} stroke="#a3e635" strokeDasharray="6 3" label={{ value: '100%', fill: '#a3e635', fontSize: 11, position: 'right' }} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload || payload.length === 0) return null;
                        const sorted = [...payload]
                          .filter(p => p.value !== null && p.value !== undefined)
                          .sort((a, b) => Number(b.value) - Number(a.value));
                        const above = sorted.filter(p => Number(p.value) >= 50);
                        const below = sorted.filter(p => Number(p.value) < 50);
                        const renderRow = (p: typeof sorted[0]) => {
                          const nk = nutrientKeys.find(n => n.key === p.dataKey);
                          const tooltipLabel = (nk as { fullLabel?: string })?.fullLabel || nk?.label || String(p.dataKey);
                          return (
                            <p key={String(p.dataKey)} style={{ margin: '2px 0', color: p.color }}>
                              {tooltipLabel}: {p.value}%
                            </p>
                          );
                        };
                        return (
                          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem', padding: '8px 12px', fontWeight: 700 }}>
                            {label && <p style={{ margin: '0', fontWeight: 600, color: '#1e293b' }}>{label}</p>}
                            {above.length > 0 && <div style={{ marginTop: 16 }}>{above.map(renderRow)}</div>}
                            {below.length > 0 && <div style={{ marginTop: (above.length > 0 || label) ? 16 : 4 }}>{below.map(renderRow)}</div>}
                          </div>
                        );
                      }}
                      wrapperStyle={{ zIndex: 10 }}
                      position={{ y: 0 }}
                      allowEscapeViewBox={{ x: false, y: true }}
                    />
                    <Legend wrapperStyle={{ fontSize: '0.75rem', fontWeight: 700 }} />
                    {nutrientKeys.map(nk => (
                      <Line
                        key={nk.key}
                        name={nk.label}
                        type="monotone"
                        dataKey={nk.key}
                        stroke={nk.color}
                        strokeWidth={2}
                        dot={{ r: 4, fill: nk.color }}
                        activeDot={{ r: 6 }}
                        connectNulls={true}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </S.ChartSection>
            );
          })()}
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
                          onClick={(e) => { e.stopPropagation(); setEditingQtyId(entry._id); setEditQtyValue(entry.quantity); setQtyError(null); }}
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
                        {[...entry.nutrients].sort((a, b) => (NUTRIENT_ORDER.get(a.key) ?? 999) - (NUTRIENT_ORDER.get(b.key) ?? 999)).filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0).map(n => {
                          const isBold = boldKeys.has(n.key);
                          const isIndent = indentKeys.has(n.key);
                          // Percentual pelo dv do perfil, igual à Home — o gravado no lançamento é o padrão da FDA
                          const dv = dvMap[n.key] ?? 0;
                          const percent = dv > 0 ? Math.round((n.value / dv) * 100) : 0;
                          const isRed = percent > 30 && redKeys.has(n.key);
                          const isGreen = !redKeys.has(n.key) && (vitaminKeys.has(n.key) ? percent > 20 : percent > 30);
                          return (
                            <S.NutrientRow key={n.key} $indent={isIndent} $bold={isBold} $red={isRed} $green={isGreen}>
                              <span>{n.label} {formatValue(n)}</span>
                              <span>{percent > 0 ? `${percent}%` : dv > 0 ? '0%' : '-'}</span>
                            </S.NutrientRow>
                          );
                        })}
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
                            <S.GridEntryName>{entry.food}</S.GridEntryName>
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
