import { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { Nutrient } from '../../types';
import { NUTRIENT_DEFS } from '../../nutrientDefs';
import QtySelect from '../QtySelect/index.js';
import * as S from './styles';

const DV_MAP = Object.fromEntries(NUTRIENT_DEFS.map(d => [d.key, d.dv]));
const NUTRIENT_ORDER = new Map(NUTRIENT_DEFS.map((d, i) => [d.key, i]));

type Period = 'manha' | 'almoco' | 'tarde' | 'noite';

const PERIOD_LABELS: Record<Period, string> = {
  manha: 'Manhã',
  almoco: 'Almoço',
  tarde: 'Tarde',
  noite: 'Noite',
};

const PERIODS: Period[] = ['manha', 'almoco', 'tarde', 'noite'];

interface DailyMealEntry {
  _id: string;
  date: string;
  period: Period;
  food: string;
  quantity: string;
  source?: string;
  nutrients: Nutrient[];
}

interface SuggestionItem {
  id: string;
  name: string;
  quantity: string;
  type: 'alimento' | 'refeição' | 'receita';
  nutrients: Nutrient[];
}

interface Favorite {
  _id: string;
  food: string;
  quantity: string;
  nutrients: Nutrient[];
}

interface SavedMeal {
  _id: string;
  name: string;
  ingredients: { food: string; quantity: string; calories?: number; nutrients?: Nutrient[] }[];
  totalCalories?: number;
  totalNutrients?: Nutrient[];
}

interface SavedRecipe {
  _id: string;
  name: string;
  ingredients: { food: string; quantity: string; calories?: number; nutrients?: Nutrient[] }[];
  totalCalories?: number;
  totalNutrients?: Nutrient[];
}

const boldKeys = new Set(['water', 'protein', 'carbs', 'fat', 'sodium']);
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'omega3', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);
const redKeys = new Set(['fat', 'saturatedFat', 'transFat', 'sugar', 'addedSugar']);
const vitaminKeys = new Set(['vitaminA', 'vitaminB1', 'vitaminB2', 'vitaminB3', 'vitaminB5', 'vitaminB6', 'vitaminB7', 'vitaminB8', 'vitaminB9', 'vitaminB12', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK', 'folateFood', 'folicAcid']);

const MACRO_KEYS = [
  { key: 'protein', label: 'Proteína', color: '#ef4444' },
  { key: 'carbs', label: 'Carboidratos', color: '#f59e0b' },
  { key: 'fat', label: 'Gordura', color: '#6366f1' },
  { key: 'fiber', label: 'Fibra', color: '#22c55e' },
];

const VITAMIN_KEYS = [
  { key: 'vitaminA',   label: 'A',   fullLabel: 'Vitamina A (Retinol)',           color: '#ef4444' },
  { key: 'vitaminB1',  label: 'B1',  fullLabel: 'Vitamina B1 (Tiamina)',          color: '#94a3b8' },
  { key: 'vitaminB2',  label: 'B2',  fullLabel: 'Vitamina B2 (Riboflavina)',      color: '#f59e0b' },
  { key: 'vitaminB3',  label: 'B3',  fullLabel: 'Vitamina B3 (Niacina)',          color: '#eab308' },
  { key: 'vitaminB5',  label: 'B5',  fullLabel: 'Vitamina B5 (Ác. Pantotênico)', color: '#ec4899' },
  { key: 'vitaminB6',  label: 'B6',  fullLabel: 'Vitamina B6 (Piridoxina)',       color: '#84cc16' },
  { key: 'vitaminB7',  label: 'B7',  fullLabel: 'Vitamina B7 (Biotina)',          color: '#34d399' },
  { key: 'vitaminB8',  label: 'B8',  fullLabel: 'Vitamina B8 (Colina)',           color: '#a3e635' },
  { key: 'vitaminB9',  label: 'B9',  fullLabel: 'Vitamina B9 (Folato)',           color: '#8b5cf6' },
  { key: 'vitaminB12', label: 'B12', fullLabel: 'Vitamina B12 (Cobalamina)',      color: '#22c55e' },
  { key: 'vitaminC',   label: 'C',   fullLabel: 'Vitamina C (Ác. Ascórbico)',    color: '#f97316' },
  { key: 'vitaminD',   label: 'D',   fullLabel: 'Vitamina D (Calciferol)',        color: '#06b6d4' },
  { key: 'vitaminE',   label: 'E',   fullLabel: 'Vitamina E (Tocoferol)',         color: '#3b82f6' },
  { key: 'vitaminK',   label: 'K',   fullLabel: 'Vitamina K (Filoquinona)',       color: '#6366f1' },
];

const MINERAL_KEYS = [
  { key: 'sodium', label: 'Sódio', color: '#94a3b8' },
  { key: 'calcium', label: 'Cálcio', color: '#3b82f6' },
  { key: 'iron', label: 'Ferro', color: '#ef4444' },
  { key: 'magnesium', label: 'Magnésio', color: '#8b5cf6' },
  { key: 'phosphorus', label: 'Fósforo', color: '#f59e0b' },
  { key: 'potassium', label: 'Potássio', color: '#22c55e' },
  { key: 'zinc', label: 'Zinco', color: '#ec4899' },
  { key: 'copper', label: 'Cobre', color: '#92400e' },
  { key: 'manganese', label: 'Manganês', color: '#166534' },
  { key: 'selenium', label: 'Selênio', color: '#6366f1' },
];

const formatValue = (n: Nutrient) => {
  if (n.key === 'calories') return String(Math.round(n.value));
  if (n.value < 10) return `${n.value.toFixed(1)} ${n.unit}`;
  return `${Math.round(n.value)} ${n.unit}`;
};

function sumNutrients(allNutrients: Nutrient[][]): Nutrient[] {
  const map = new Map<string, Nutrient>();
  for (const nutrients of allNutrients) {
    for (const n of nutrients) {
      const existing = map.get(n.key);
      if (existing) {
        const value = parseFloat((existing.value + n.value).toFixed(2));
        const dv = DV_MAP[n.key] ?? 0;
        const percent = dv > 0 ? Math.round((value / dv) * 100) : 0;
        map.set(n.key, { ...existing, value, dv, percent });
      } else {
        const dv = DV_MAP[n.key] ?? 0;
        const percent = dv > 0 && n.value > 0 ? Math.round((n.value / dv) * 100) : 0;
        map.set(n.key, { ...n, dv, percent });
      }
    }
  }
  return Array.from(map.values());
}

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

let suggestionsCache: SuggestionItem[] | null = null;

function DailyTracker() {
  const [entries, setEntries] = useState<DailyMealEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [datesWithData, setDatesWithData] = useState<string[]>([]);
  const [inputs, setInputs] = useState<Record<Period, string>>({ manha: '', almoco: '', tarde: '', noite: '' });
  const [dropdownPeriod, setDropdownPeriod] = useState<Period | null>(null);

  const [suggestions, setSuggestions] = useState<SuggestionItem[]>(suggestionsCache ?? []);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [chartMode, setChartMode] = useState<'macros' | 'vitaminas' | 'minerais'>('macros');
  const [editingQtyId, setEditingQtyId] = useState<string | null>(null);
  const [editQtyValue, setEditQtyValue] = useState('');
  const dropdownRefs = useRef<Map<Period, HTMLDivElement>>(new Map());

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const today = getTodayDate();
  const isToday = selectedDate === today;

  // Fetch dates with data
  useEffect(() => {
    const fetchDates = async () => {
      try {
        const res = await fetch(`${base}/api/daily-meals/dates`);
        if (res.ok) setDatesWithData(await res.json());
      } catch { /* ignore */ }
    };
    fetchDates();
  }, [base, entries]);

  // Fetch entries for selected date
  useEffect(() => {
    setLoadingEntries(true);
    setExpandedIds(new Set());
    const fetchEntries = async () => {
      try {
        const res = await fetch(`${base}/api/daily-meals?date=${selectedDate}`);
        if (res.ok) setEntries(await res.json());
        else setEntries([]);
      } catch { setEntries([]); }
      finally { setLoadingEntries(false); }
    };
    fetchEntries();
  }, [base, selectedDate]);

  // Fetch suggestions once; cache in module scope so remounts don't refetch
  useEffect(() => {
    if (suggestionsCache) return;
    const fetchSuggestions = async () => {
      const items: SuggestionItem[] = [];
      try {
        const [favRes, mealRes, recipeRes] = await Promise.all([
          fetch(`${base}/api/favorites`),
          fetch(`${base}/api/meals`),
          fetch(`${base}/api/recipes`),
        ]);
        if (favRes.ok) {
          const favs: Favorite[] = await favRes.json();
          for (const f of favs) {
            items.push({ id: `fav-${f._id}`, name: f.food, quantity: f.quantity, type: 'alimento', nutrients: f.nutrients });
          }
        }
        if (mealRes.ok) {
          const meals: SavedMeal[] = await mealRes.json();
          for (const m of meals) {
            const qty = `${m.ingredients.length} alimento${m.ingredients.length !== 1 ? 's' : ''}`;
            items.push({ id: `meal-${m._id}`, name: m.name, quantity: qty, type: 'refeição', nutrients: m.totalNutrients || [] });
          }
        }
        if (recipeRes.ok) {
          const recipes: SavedRecipe[] = await recipeRes.json();
          for (const r of recipes) {
            const qty = `${r.ingredients.length} ingrediente${r.ingredients.length !== 1 ? 's' : ''}`;
            items.push({ id: `recipe-${r._id}`, name: r.name, quantity: qty, type: 'receita', nutrients: r.totalNutrients || [] });
          }
        }
      } catch { /* ignore */ }
      suggestionsCache = items;
      setSuggestions(items);
    };
    fetchSuggestions();
  }, [base]);

  // Close dropdown on outside click
  useEffect(() => {
    if (dropdownPeriod === null) return;
    const handleClick = (e: MouseEvent) => {
      const el = dropdownRefs.current.get(dropdownPeriod);
      if (el && !el.contains(e.target as Node)) setDropdownPeriod(null);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [dropdownPeriod]);

  const getFiltered = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return suggestions.slice(0, 10);
    return suggestions.filter(s => s.name.toLowerCase().includes(q)).slice(0, 10);
  };

  const handleInputChange = (period: Period, value: string) => {
    setInputs(prev => ({ ...prev, [period]: value }));
    setDropdownPeriod(value.trim() || document.activeElement?.tagName === 'INPUT' ? period : null);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (period: Period, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (dropdownPeriod !== period) return;
    const filtered = getFiltered(inputs[period]);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(i => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(i => (i <= 0 ? filtered.length - 1 : i - 1));
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && highlightedIndex < filtered.length) {
        e.preventDefault();
        handleSelect(period, filtered[highlightedIndex]);
        setHighlightedIndex(-1);
      }
    } else if (e.key === 'Escape') {
      setDropdownPeriod(null);
      setHighlightedIndex(-1);
    }
  };

  const handleSelect = async (period: Period, item: SuggestionItem) => {
    setInputs(prev => ({ ...prev, [period]: '' }));
    setDropdownPeriod(null);

    if (item.nutrients.length === 0) return;

    try {
      const res = await fetch(`${base}/api/daily-meals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          period,
          food: item.name,
          quantity: item.quantity,
          source: item.type,
          nutrients: item.nutrients,
        }),
      });
      if (res.ok) {
        const saved: DailyMealEntry = await res.json();
        setEntries(prev => [...prev, saved]);
      }
    } catch { /* ignore */ }
  };

  const handleRemove = async (id: string) => {
    try {
      const res = await fetch(`${base}/api/daily-meals/${id}`, { method: 'DELETE' });
      if (res.ok) setEntries(prev => prev.filter(e => e._id !== id));
    } catch { /* ignore */ }
  };

  const parseNumber = (s: string): number | null => {
    const match = s.replace(',', '.').match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : null;
  };

  const handleQtySubmit = async (entry: DailyMealEntry, override?: string) => {
    const newQty = (override ?? editQtyValue).trim();
    if (!newQty || newQty === entry.quantity) {
      setEditingQtyId(null);
      return;
    }

    const oldNum = parseNumber(entry.quantity);
    const newNum = parseNumber(newQty);
    const ratio = oldNum && newNum ? newNum / oldNum : null;

    const newNutrients = ratio
      ? entry.nutrients.map(n => ({
          ...n,
          value: parseFloat((n.value * ratio).toFixed(2)),
          percent: n.dv > 0 ? Math.round(((n.value * ratio) / n.dv) * 100) : 0,
        }))
      : entry.nutrients;

    try {
      const res = await fetch(`${base}/api/daily-meals/${entry._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQty, nutrients: newNutrients }),
      });
      if (res.ok) {
        const updated: DailyMealEntry = await res.json();
        setEntries(prev => prev.map(e => e._id === entry._id ? updated : e));
      }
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

  // Compute totals
  const allNutrients = entries.filter(e => e.nutrients.length > 0).map(e => e.nutrients);
  const dayTotals = allNutrients.length > 0 ? sumNutrients(allNutrients) : [];
  const dayCalories = dayTotals.find(n => n.key === 'calories')?.value ?? 0;

  const entriesByPeriod = (period: Period) => entries.filter(e => e.period === period);

  const periodCalories = (period: Period) => {
    const periodEntries = entriesByPeriod(period);
    if (periodEntries.length === 0) return 0;
    const merged = sumNutrients(periodEntries.map(e => e.nutrients));
    return merged.find(n => n.key === 'calories')?.value ?? 0;
  };

  const TYPE_LABELS: Record<string, string> = { alimento: 'Alimento', 'refeição': 'Refeição', receita: 'Receita' };

  const goToPreviousDate = () => setSelectedDate(shiftDate(selectedDate, -1));

  const goToNextDate = () => {
    if (!isToday) setSelectedDate(shiftDate(selectedDate, 1));
  };

  // Week strip: 7 days ending at min(Saturday of selected week, today)
  const weekDays = (() => {
    const d = new Date(selectedDate + 'T12:00:00');
    const todayD = new Date(today + 'T12:00:00');
    const saturday = new Date(d);
    saturday.setDate(d.getDate() - d.getDay() + 6); // Saturday of selected week
    const windowEnd = saturday <= todayD ? saturday : todayD;
    const windowStart = new Date(windowEnd);
    windowStart.setDate(windowEnd.getDate() - 6);
    const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(windowStart);
      day.setDate(windowStart.getDate() + i);
      const dateStr = toDateStr(day);
      return { dateStr, name: DAY_NAMES[day.getDay()], num: day.getDate() };
    });
  })();

  const historyDates = datesWithData.filter(d => d !== selectedDate).slice(0, 7);

  return (
    <S.Container>
      {/* Date navigation */}
      <S.DateNav>
        <S.DateNavButton onClick={goToPreviousDate} disabled={false} title="Dia anterior">
          &#8249;
        </S.DateNavButton>
        <S.DateNavCenter>
          <S.DateNavLabel>{formatDateLabel(selectedDate)}</S.DateNavLabel>
          {!isToday && (
            <S.DateNavToday onClick={() => setSelectedDate(getTodayDate())}>
              Ir para hoje
            </S.DateNavToday>
          )}
        </S.DateNavCenter>
        <S.DateNavButton onClick={goToNextDate} disabled={isToday} title="Próximo dia">
          &#8250;
        </S.DateNavButton>
      </S.DateNav>

      {/* Week strip */}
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

      {/* Day total summary */}
      {dayTotals.length > 0 && (
        <>
          <S.DaySummary>
            <S.DaySummaryTitle>Resumo do Dia</S.DaySummaryTitle>
            <S.DaySummaryCalories>{Math.round(dayCalories)} kcal</S.DaySummaryCalories>
          </S.DaySummary>

          {/* Nutrient chart — cumulative line */}
          {entries.length > 0 && (() => {
            const nutrientKeys = chartMode === 'macros' ? MACRO_KEYS : chartMode === 'vitaminas' ? VITAMIN_KEYS : MINERAL_KEYS;

            // Build cumulative data grouped by meal period (Manhã → Tarde → Noite)
            const accumulator: Record<string, number> = {};
            for (const nk of nutrientKeys) accumulator[nk.key] = 0;

            // Origin at 0 + all 3 periods; periods without data have null values
            const zeroRow: Record<string, string | number | null> = { name: '' };
            for (const nk of nutrientKeys) zeroRow[nk.key] = 0;
            const chartData: Record<string, string | number | null>[] = [zeroRow];
            for (const period of PERIODS) {
              const periodEntries = entries.filter(e => e.period === period && e.nutrients.length > 0);
              const hasData = periodEntries.length > 0;
              if (hasData) {
                for (const e of periodEntries) {
                  for (const nk of nutrientKeys) {
                    const n = e.nutrients.find(nu => nu.key === nk.key);
                    if (n && n.dv > 0) {
                      accumulator[nk.key] += (n.value / n.dv) * 100;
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
                    <Legend
                      payload={nutrientKeys.map(nk => ({
                        value: nk.label,
                        type: 'line' as const,
                        color: nk.color,
                        id: nk.key,
                      }))}
                      wrapperStyle={{ fontSize: '0.75rem', fontWeight: 700 }}
                    />
                    {nutrientKeys.map(nk => (
                      <Line
                        key={nk.key}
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

      {PERIODS.map(period => {
        const periodEntries = entriesByPeriod(period);
        const pCal = periodCalories(period);

        return (
          <S.PeriodSection key={period}>
            <S.PeriodHeader>
              <S.PeriodTitle>{PERIOD_LABELS[period]}</S.PeriodTitle>
              {pCal > 0 && <S.PeriodCalories>{Math.round(pCal)} kcal</S.PeriodCalories>}
            </S.PeriodHeader>

            {/* Input with autocomplete */}
            <S.AutocompleteWrapper
              ref={(el: HTMLDivElement | null) => {
                if (el) dropdownRefs.current.set(period, el);
                else dropdownRefs.current.delete(period);
              }}
            >
              <S.PeriodInput
                type="text"
                value={inputs[period]}
                onChange={(e) => handleInputChange(period, e.target.value)}
                onFocus={() => setDropdownPeriod(period)}
                onKeyDown={(e) => handleKeyDown(period, e)}
                placeholder="Buscar alimento, refeição ou receita..."
                autoComplete="off"
              />
              {dropdownPeriod === period && (() => {
                const filtered = getFiltered(inputs[period]);
                return filtered.length > 0 ? (
                  <S.Dropdown>
                    {filtered.map((item, idx) => (
                      <S.DropdownItem key={item.id} $highlighted={idx === highlightedIndex} onMouseDown={() => handleSelect(period, item)}>
                        <S.DropdownItemLeft>
                          <S.DropdownItemName>{item.name}</S.DropdownItemName>
                          <S.DropdownItemQty>{item.quantity}</S.DropdownItemQty>
                        </S.DropdownItemLeft>
                        <S.TypeBadge $type={item.type}>{TYPE_LABELS[item.type]}</S.TypeBadge>
                      </S.DropdownItem>
                    ))}
                  </S.Dropdown>
                ) : null;
              })()}
            </S.AutocompleteWrapper>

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
                            onCancel={() => setEditingQtyId(null)}
                          />
                        </S.EntryQtyForm>
                      ) : (
                        <S.EntryQty
                          onClick={(e) => { e.stopPropagation(); setEditingQtyId(entry._id); setEditQtyValue(entry.quantity); }}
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
                          const isRed = n.percent > 30 && redKeys.has(n.key);
                          const isGreen = !redKeys.has(n.key) && (vitaminKeys.has(n.key) ? n.percent > 20 : n.percent > 30);
                          return (
                            <S.NutrientRow key={n.key} $indent={isIndent} $bold={isBold} $red={isRed} $green={isGreen}>
                              <span>{n.label} {formatValue(n)}</span>
                              <span>{n.percent > 0 ? `${n.percent}%` : n.dv > 0 ? '0%' : '-'}</span>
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

      {/* History — quick access to past days */}
      {historyDates.length > 0 && (
        <S.HistorySection>
          <S.HistoryTitle>Dias anteriores</S.HistoryTitle>
          <S.HistoryList>
            {historyDates.map(d => (
              <S.HistoryItem key={d} onClick={() => setSelectedDate(d)}>
                {formatDateLabel(d)}
              </S.HistoryItem>
            ))}
          </S.HistoryList>
        </S.HistorySection>
      )}
    </S.Container>
  );
}

export default DailyTracker;
