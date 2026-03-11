import { useState, useEffect, useRef } from 'react';
import { LineChart, Line, BarChart, Bar, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { Nutrient } from '../../types';
import * as S from './styles';

type Period = 'manha' | 'tarde' | 'noite';

const PERIOD_LABELS: Record<Period, string> = {
  manha: 'Manhã',
  tarde: 'Tarde',
  noite: 'Noite',
};

const PERIODS: Period[] = ['manha', 'tarde', 'noite'];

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
const indentKeys = new Set(['saturatedFat', 'transFat', 'monoFat', 'polyFat', 'netCarbs', 'fiber', 'sugar', 'addedSugar', 'sugarAlcohol', 'folateFood', 'folicAcid']);

const MACRO_KEYS = [
  { key: 'protein', label: 'Proteína', color: '#ef4444' },
  { key: 'carbs', label: 'Carboidratos', color: '#f59e0b' },
  { key: 'fat', label: 'Gordura', color: '#6366f1' },
  { key: 'fiber', label: 'Fibra', color: '#22c55e' },
  { key: 'cholesterol', label: 'Colesterol', color: '#8b5cf6' },
  { key: 'sodium', label: 'Sódio', color: '#06b6d4' },
];

const VITAMIN_KEYS = [
  { key: 'vitaminA', label: 'Vit A', color: '#ef4444' },
  { key: 'vitaminB1', label: 'B1', color: '#f97316' },
  { key: 'vitaminB2', label: 'B2', color: '#f59e0b' },
  { key: 'vitaminB3', label: 'B3', color: '#eab308' },
  { key: 'vitaminB6', label: 'B6', color: '#84cc16' },
  { key: 'vitaminB12', label: 'B12', color: '#22c55e' },
  { key: 'vitaminC', label: 'Vit C', color: '#14b8a6' },
  { key: 'vitaminD', label: 'Vit D', color: '#06b6d4' },
  { key: 'vitaminE', label: 'Vit E', color: '#3b82f6' },
  { key: 'vitaminK', label: 'Vit K', color: '#6366f1' },
  { key: 'folate', label: 'Folato', color: '#8b5cf6' },
];

const MINERAL_KEYS = [
  { key: 'calcium', label: 'Cálcio', color: '#3b82f6' },
  { key: 'iron', label: 'Ferro', color: '#ef4444' },
  { key: 'magnesium', label: 'Magnésio', color: '#8b5cf6' },
  { key: 'phosphorus', label: 'Fósforo', color: '#f59e0b' },
  { key: 'potassium', label: 'Potássio', color: '#22c55e' },
  { key: 'zinc', label: 'Zinco', color: '#06b6d4' },
  { key: 'copper', label: 'Cobre', color: '#f97316' },
  { key: 'manganese', label: 'Manganês', color: '#14b8a6' },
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
        const percent = n.dv > 0 ? Math.round((value / n.dv) * 100) : 0;
        map.set(n.key, { ...existing, value, percent });
      } else {
        map.set(n.key, { ...n });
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

function DailyTracker() {
  const [entries, setEntries] = useState<DailyMealEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [datesWithData, setDatesWithData] = useState<string[]>([]);
  const [inputs, setInputs] = useState<Record<Period, string>>({ manha: '', tarde: '', noite: '' });
  const [dropdownPeriod, setDropdownPeriod] = useState<Period | null>(null);

  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [chartMode, setChartMode] = useState<'macros' | 'vitaminas' | 'minerais'>('macros');
  const [historyPeriod, setHistoryPeriod] = useState<7 | 14 | 30>(7);
  const [historyData, setHistoryData] = useState<{ date: string; nutrients: Record<string, number> }[]>([]);
  const [historyMode, setHistoryMode] = useState<'calorias' | 'macros' | 'vitaminas' | 'minerais'>('calorias');
  const [editingQtyId, setEditingQtyId] = useState<string | null>(null);
  const [editQtyValue, setEditQtyValue] = useState('');
  const dropdownRefs = useRef<Map<Period, HTMLDivElement>>(new Map());

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const today = getTodayDate();
  const isToday = selectedDate === today;

  // Fetch history summary
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${base}/api/daily-meals/summary?days=${historyPeriod}`);
        if (res.ok) setHistoryData(await res.json());
      } catch { /* ignore */ }
    };
    fetchHistory();
  }, [base, historyPeriod, entries]);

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

  // Fetch suggestions (once)
  useEffect(() => {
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

  const handleQtySubmit = async (entry: DailyMealEntry) => {
    const newQty = editQtyValue.trim();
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

  const goToPreviousDate = () => {
    const prev = shiftDate(selectedDate, -1);
    setSelectedDate(prev);
  };

  const goToNextDate = () => {
    if (!isToday) {
      const next = shiftDate(selectedDate, 1);
      setSelectedDate(next);
    }
  };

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
          {!isToday && <S.DateNavSub>{selectedDate.split('-').reverse().join('/')}</S.DateNavSub>}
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
                    <ReferenceLine y={100} stroke="#c44" strokeDasharray="6 3" label={{ value: '100%', fill: '#c44', fontSize: 11, position: 'right' }} />
                    <Tooltip
                      formatter={(value, name) => {
                        const nk = nutrientKeys.find(n => n.key === String(name));
                        return [`${value}%`, nk?.label || String(name)];
                      }}
                      contentStyle={{
                        background: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '0.8rem',
                      }}
                      wrapperStyle={{ zIndex: 10 }}
                      position={{ y: 0 }}
                      allowEscapeViewBox={{ x: false, y: true }}
                    />
                    <Legend
                      formatter={(value: string) => {
                        const nk = nutrientKeys.find(n => n.key === value);
                        return nk?.label || value;
                      }}
                      wrapperStyle={{ fontSize: '0.75rem' }}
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
                        connectNulls={false}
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
                placeholder="Buscar alimento, refeição ou receita..."
                autoComplete="off"
              />
              {dropdownPeriod === period && (() => {
                const filtered = getFiltered(inputs[period]);
                return filtered.length > 0 ? (
                  <S.Dropdown>
                    {filtered.map(item => (
                      <S.DropdownItem key={item.id} onMouseDown={() => handleSelect(period, item)}>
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
                        <S.EntryQtyForm onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); handleQtySubmit(entry); }}>
                          <S.EntryQtyInput
                            type="text"
                            value={editQtyValue}
                            onChange={(e) => setEditQtyValue(e.target.value)}
                            autoFocus
                            onBlur={() => handleQtySubmit(entry)}
                            onKeyDown={(e) => { if (e.key === 'Escape') setEditingQtyId(null); }}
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
                        {entry.nutrients.filter(n => n.key !== 'calories' && n.key !== 'water' && n.value > 0).map(n => {
                          const isBold = boldKeys.has(n.key);
                          const isIndent = indentKeys.has(n.key);
                          return (
                            <S.NutrientRow key={n.key} $indent={isIndent} $bold={isBold}>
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

      {/* Historical chart */}
      {historyData.length > 1 && (() => {
        const n = historyData.length;
        const chartData = historyData.map(d => {
          const [, m, day] = d.date.split('-');
          return { name: `${day}/${m}`, ...d.nutrients };
        });
        const avgCalories = Math.round(historyData.reduce((s, d) => s + (d.nutrients.calories || 0), 0) / n);

        // Compute average %DV for micros
        const DV: Record<string, number> = {
          vitaminA: 900, vitaminB1: 1.2, vitaminB2: 1.3, vitaminB3: 16, vitaminB6: 1.7,
          vitaminB12: 2.4, vitaminC: 90, vitaminD: 20, vitaminE: 15, vitaminK: 120, folate: 400,
          calcium: 1000, iron: 18, magnesium: 400, phosphorus: 1250, potassium: 3500,
          zinc: 11, copper: 0.9, manganese: 2.3, selenium: 55,
        };

        const vitaminDefs = VITAMIN_KEYS;
        const mineralDefs = MINERAL_KEYS;

        const computeAvgDV = (defs: { key: string; label: string; color: string }[]) =>
          defs.map(d => {
            const total = historyData.reduce((s, day) => s + (day.nutrients[d.key] || 0), 0);
            const avgValue = total / n;
            const dv = DV[d.key] || 1;
            const pct = Math.round((avgValue / dv) * 100);
            return { ...d, pct };
          }).sort((a, b) => a.pct - b.pct);

        const xProps = { tick: { fontSize: 11, fill: '#64748b' }, interval: chartData.length > 14 ? 2 : 0, angle: chartData.length > 14 ? -45 : 0, textAnchor: (chartData.length > 14 ? 'end' : 'middle') as 'end' | 'middle', height: chartData.length > 14 ? 50 : 30 };
        const tooltipStyle = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem' };

        const renderMicroAvg = (defs: { key: string; label: string; color: string }[]) => {
          const data = computeAvgDV(defs);
          return (
            <ResponsiveContainer width="100%" height={Math.max(200, data.length * 36)}>
              <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v: number) => `${v}%`} />
                <YAxis type="category" dataKey="label" tick={{ fontSize: 12, fill: '#1e293b' }} width={70} />
                <ReferenceLine x={100} stroke="#c44" strokeDasharray="6 3" />
                <Tooltip
                  formatter={(value) => [`${value}%`, '% VD médio']}
                  contentStyle={tooltipStyle}
                />
                <Bar dataKey="pct" radius={[0, 4, 4, 0]}>
                  {data.map((d, i) => (
                    <Cell key={i} fill={d.pct < 50 ? '#ef4444' : d.pct < 100 ? '#f59e0b' : '#22c55e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          );
        };

        return (
          <S.HistorySection>
            <S.ChartHeader>
              <S.HistoryTitle>Histórico</S.HistoryTitle>
              <S.ChartToggle>
                {([7, 14, 30] as const).map(p => (
                  <S.ChartToggleOption
                    key={p}
                    $active={historyPeriod === p}
                    onClick={() => setHistoryPeriod(p)}
                  >
                    {p}d
                  </S.ChartToggleOption>
                ))}
              </S.ChartToggle>
            </S.ChartHeader>

            <S.ChartHeader style={{ marginBottom: 8 }}>
              <S.HistoryAvg>Média: {avgCalories} kcal/dia ({n} dias)</S.HistoryAvg>
              <S.ChartToggle>
                {(['calorias', 'macros', 'vitaminas', 'minerais'] as const).map(mode => (
                  <S.ChartToggleOption
                    key={mode}
                    $active={historyMode === mode}
                    onClick={() => setHistoryMode(mode)}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </S.ChartToggleOption>
                ))}
              </S.ChartToggle>
            </S.ChartHeader>

            {historyMode === 'calorias' && (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 4, left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" {...xProps} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(value) => [`${value} kcal`, 'Calorias']}
                    contentStyle={tooltipStyle}
                    cursor={{ fill: 'rgba(139, 105, 20, 0.08)' }}
                  />
                  <ReferenceLine y={2000} stroke="#c44" strokeDasharray="6 3" label={{ value: '2000', fill: '#c44', fontSize: 11, position: 'right' }} />
                  <Bar dataKey="calories" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}

            {historyMode === 'macros' && (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 4, left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" {...xProps} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v: number) => `${v}g`} />
                  <Tooltip
                    formatter={(value, name) => {
                      const labels: Record<string, string> = { protein: 'Proteína', carbs: 'Carboidratos', fat: 'Gordura', fiber: 'Fibra' };
                      return [`${Math.round(Number(value))}g`, labels[String(name)] || String(name)];
                    }}
                    contentStyle={tooltipStyle}
                    cursor={{ fill: 'rgba(139, 105, 20, 0.08)' }}
                  />
                  <Legend
                    formatter={(value: string) => {
                      const labels: Record<string, string> = { protein: 'Proteína', carbs: 'Carboidratos', fat: 'Gordura', fiber: 'Fibra' };
                      return labels[value] || value;
                    }}
                    wrapperStyle={{ fontSize: '0.75rem' }}
                  />
                  <Bar dataKey="protein" stackId="macros" fill="#ef4444" />
                  <Bar dataKey="carbs" stackId="macros" fill="#f59e0b" />
                  <Bar dataKey="fat" stackId="macros" fill="#6366f1" />
                  <Bar dataKey="fiber" stackId="macros" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}

            {historyMode === 'vitaminas' && (
              <>
                <S.MicroLegend>
                  <S.MicroLegendItem $color="#ef4444">&#9679; &lt;50% — Deficiente</S.MicroLegendItem>
                  <S.MicroLegendItem $color="#f59e0b">&#9679; 50–99% — Insuficiente</S.MicroLegendItem>
                  <S.MicroLegendItem $color="#22c55e">&#9679; &ge;100% — Adequado</S.MicroLegendItem>
                </S.MicroLegend>
                {renderMicroAvg(vitaminDefs)}
              </>
            )}

            {historyMode === 'minerais' && (
              <>
                <S.MicroLegend>
                  <S.MicroLegendItem $color="#ef4444">&#9679; &lt;50% — Deficiente</S.MicroLegendItem>
                  <S.MicroLegendItem $color="#f59e0b">&#9679; 50–99% — Insuficiente</S.MicroLegendItem>
                  <S.MicroLegendItem $color="#22c55e">&#9679; &ge;100% — Adequado</S.MicroLegendItem>
                </S.MicroLegend>
                {renderMicroAvg(mineralDefs)}
              </>
            )}
          </S.HistorySection>
        );
      })()}
    </S.Container>
  );
}

export default DailyTracker;
