import { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, Legend, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { NUTRIENT_DEFS, NUTRIENT_SECTIONS } from '../../nutrientDefs';
import { Nutrient } from '../../types';
import { API_BASE } from '../../utils/apiBase';
import { SuggestionItem } from '../../utils/foodSuggestions';
import { useDvMap } from '../../dv/DvContext';
import { PERIOD_LABELS, Period, periodForHour } from '../DailyTracker/constants';
import NutrientRing from './NutrientRing';
import QuickAdd from './QuickAdd';
import * as S from './styles';
import { ADEQUACY_LEVELS, MACRO_KEYS, RANGE_PRESETS, SUMMARY_DAYS } from './constants';

interface DaySummary {
  date: string;
  nutrients: Record<string, number>;
}

interface DailyMealEntry {
  _id: string;
  period: Period;
  food: string;
  quantity: string;
  nutrients: Nutrient[];
}

interface NutrientPercent {
  key: string;
  label: string;
  shortLabel: string;
  unit: string;
  avgValue: number;
  percent: number;
}

// "Vitamina B5 (Ác. Pantotênico)" -> "Vitamina B5", para caber no card
const shortenLabel = (label: string) => label.replace(/\s*\(.*\)\s*$/, '');

const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

// Data de N dias atrás, incluindo hoje (N=7 -> hoje e os 6 anteriores)
const daysAgoISO = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - (n - 1));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatBR = (iso: string) => iso.split('-').reverse().join('/');

function Home() {
  const dvMap = useDvMap();
  const [summary, setSummary] = useState<DaySummary[]>([]);
  const [entries, setEntries] = useState<DailyMealEntry[]>([]);
  const [from, setFrom] = useState(() => daysAgoISO(SUMMARY_DAYS));
  const [to, setTo] = useState(todayISO);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSummary = useCallback(async () => {
    if (from > to) {
      setError('A data inicial não pode ser depois da final.');
      setSummary([]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/daily-meals/summary?from=${from}&to=${to}`);
      if (!res.ok) throw new Error('Failed to fetch');
      setSummary(await res.json());
      setError('');
    } catch {
      setError('Erro ao carregar o resumo nutricional.');
    }
  }, [from, to]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  useEffect(() => {
    const loadToday = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/daily-meals?date=${todayISO()}`);
        if (res.ok) setEntries(await res.json());
      } catch { /* ignore */ } finally {
        setLoading(false);
      }
    };
    loadToday();
  }, []);

  const applyPreset = (days: number) => {
    setFrom(daysAgoISO(days));
    setTo(todayISO());
  };

  // Presets são "os últimos N dias até hoje" — só ficam ativos se o intervalo bater exatamente
  const activePreset = RANGE_PRESETS.find(p => from === daysAgoISO(p.days) && to === todayISO())?.days;

  const handleAdd = async (item: SuggestionItem) => {
    if (item.nutrients.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/daily-meals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: todayISO(),
          period: periodForHour(new Date().getHours()),
          food: item.name,
          quantity: item.quantity,
          source: item.type,
          nutrients: item.nutrients,
        }),
      });
      if (res.ok) {
        const saved: DailyMealEntry = await res.json();
        setEntries(prev => [...prev, saved]);
        await fetchSummary();
      }
    } catch { /* ignore */ } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/daily-meals/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setEntries(prev => prev.filter(e => e._id !== id));
        await fetchSummary();
      }
    } catch { /* ignore */ }
  };

  const todayCalories = Math.round(
    entries.reduce((sum, e) => sum + (e.nutrients.find(n => n.key === 'calories')?.value ?? 0), 0)
  );

  const days = summary.length;

  const avgPercents = (keys: string[]): NutrientPercent[] =>
    keys
      .map(key => NUTRIENT_DEFS.find(def => def.key === key))
      .filter((def): def is NonNullable<typeof def> => !!def && (dvMap[def.key] ?? 0) > 0)
      .map(def => {
        const dv = dvMap[def.key];
        const total = summary.reduce((sum, day) => sum + (day.nutrients[def.key] || 0), 0);
        const avgValue = total / days;
        return {
          key: def.key,
          label: def.label,
          shortLabel: shortenLabel(def.label),
          unit: def.unit,
          avgValue: parseFloat(avgValue.toFixed(2)),
          percent: Math.round((avgValue / dv) * 100),
        };
      });

  const avgCalories = days > 0
    ? Math.round(summary.reduce((sum, day) => sum + (day.nutrients.calories || 0), 0) / days)
    : 0;

  // Macros: % do VD por dia, uma linha por macro
  const macroPerDay = summary.map(day => {
    const [, month, dayOfMonth] = day.date.split('-');
    const row: Record<string, string | number> = { name: `${dayOfMonth}/${month}` };
    for (const macro of MACRO_KEYS) {
      const dv = dvMap[macro.key] || 1;
      row[macro.key] = Math.round(((day.nutrients[macro.key] || 0) / dv) * 100);
    }
    return row;
  });

  const renderMacroChart = () => (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={macroPerDay} margin={{ top: 8, right: 24, bottom: 4, left: -12 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: '#64748b' }}
          interval={days > 12 ? Math.ceil(days / 12) - 1 : 0}
          height={30}
        />
        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v: number) => `${v}%`} />
        <ReferenceLine y={50} stroke="#ef4444" strokeDasharray="6 3" label={{ value: '50%', fill: '#ef4444', fontSize: 11, position: 'right' }} />
        <ReferenceLine y={100} stroke="#22c55e" strokeDasharray="6 3" label={{ value: '100%', fill: '#22c55e', fontSize: 11, position: 'right' }} />
        <Tooltip
          contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem' }}
          formatter={(value, name) => [`${value}%`, MACRO_KEYS.find(m => m.key === String(name))?.label ?? String(name)]}
        />
        <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
        {MACRO_KEYS.map(macro => (
          <Line
            key={macro.key}
            name={macro.label}
            type="monotone"
            dataKey={macro.key}
            stroke={macro.color}
            strokeWidth={2}
            dot={{ r: 4, fill: macro.color }}
            activeDot={{ r: 6 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );

  const renderRings = (data: NutrientPercent[]) => (
    <S.RingGrid>
      {data.map(n => (
        <NutrientRing
          key={n.key}
          avgValue={n.avgValue}
          label={n.shortLabel}
          percent={n.percent}
          title={n.label}
          unit={n.unit}
        />
      ))}
    </S.RingGrid>
  );

  const renderSections = () =>
    NUTRIENT_SECTIONS.map(section => (
      <S.Section key={section.title}>
        <S.SectionTitle>{section.title}</S.SectionTitle>
        {section.title === 'Macronutrientes' ? (
          renderMacroChart()
        ) : (
          <>
            <S.Legend>
              {ADEQUACY_LEVELS.map(level => (
                <S.LegendItem key={level.label} $color={level.color}>● {level.label}</S.LegendItem>
              ))}
            </S.Legend>
            {renderRings(avgPercents(section.keys))}
          </>
        )}
      </S.Section>
    ));

  if (loading) return <S.Container><S.EmptyText>Carregando...</S.EmptyText></S.Container>;

  const renderRangeBar = () => (
    <S.RangeBar>
      {RANGE_PRESETS.map(preset => (
        <S.PresetButton
          key={preset.days}
          $active={activePreset === preset.days}
          onClick={() => applyPreset(preset.days)}
        >
          {preset.label}
        </S.PresetButton>
      ))}
      <S.DateInput type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
      <S.RangeSeparator>até</S.RangeSeparator>
      <S.DateInput type="date" value={to} min={from} max={todayISO()} onChange={(e) => setTo(e.target.value)} />
    </S.RangeBar>
  );

  const renderCharts = () => {
    const header = (
      <S.Header>
        <S.Title>Resumo nutricional</S.Title>
        {renderRangeBar()}
      </S.Header>
    );

    if (days === 0) {
      return (
        <>
          {header}
          <S.EmptyText>
            Nenhuma refeição registrada entre {formatBR(from)} e {formatBR(to)}.
          </S.EmptyText>
        </>
      );
    }

    return (
      <>
        {header}
        <S.AvgLabel>
          {formatBR(from)} a {formatBR(to)} · {days} dia{days !== 1 ? 's' : ''} com registro · média de {avgCalories} kcal/dia
        </S.AvgLabel>
        {renderSections()}
      </>
    );
  };

  return (
    <S.Container>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      <QuickAdd onSelect={handleAdd} saving={saving} />

      <S.Section>
        <S.Header>
          <S.SectionTitle>Consumido hoje</S.SectionTitle>
          {entries.length > 0 && <S.AvgLabel>{todayCalories} kcal</S.AvgLabel>}
        </S.Header>
        {entries.length === 0 ? (
          <S.EmptyText>Nada registrado hoje ainda.</S.EmptyText>
        ) : (
          <S.TodayList>
            {entries.map(entry => {
              const calories = entry.nutrients.find(n => n.key === 'calories')?.value ?? 0;
              return (
                <S.TodayItem key={entry._id}>
                  <S.TodayName>{entry.food}</S.TodayName>
                  <S.TodayQty>{entry.quantity}</S.TodayQty>
                  <S.PeriodBadge>{PERIOD_LABELS[entry.period]}</S.PeriodBadge>
                  {calories > 0 && <S.CalorieBadge>{Math.round(calories)} kcal</S.CalorieBadge>}
                  <S.DeleteButton onClick={() => handleDelete(entry._id)} title="Remover">&times;</S.DeleteButton>
                </S.TodayItem>
              );
            })}
          </S.TodayList>
        )}
      </S.Section>

      {renderCharts()}
    </S.Container>
  );
}

export default Home;
