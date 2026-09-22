import { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, Legend, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { NUTRIENT_DEFS, NUTRIENT_SECTIONS } from '../../nutrientDefs';
import { api } from '../../utils/api';
import { useDvMap } from '../../dv/DvContext';
import NutrientRing from './NutrientRing';
import * as S from './styles';
import { CALORIES_COLOR, MACRO_KEYS, RANGE_PRESETS, SUMMARY_DAYS } from './constants';
import { ADEQUACY_LEVELS } from '../../utils/adequacy';

interface DaySummary {
  date: string;
  nutrients: Record<string, number>;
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
  const [from, setFrom] = useState(() => daysAgoISO(SUMMARY_DAYS));
  const [to, setTo] = useState(todayISO);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSummary = useCallback(async () => {
    if (from > to) {
      setError('A data inicial não pode ser depois da final.');
      setSummary([]);
      return;
    }
    try {
      setSummary(await api.get(`/api/daily-meals/summary?from=${from}&to=${to}`));
      setError('');
    } catch {
      setError('Erro ao carregar o resumo nutricional.');
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const applyPreset = (days: number) => {
    setFrom(daysAgoISO(days));
    setTo(todayISO());
  };

  // Presets são "os últimos N dias até hoje" — só ficam ativos se o intervalo bater exatamente
  const activePreset = RANGE_PRESETS.find(p => from === daysAgoISO(p.days) && to === todayISO())?.days;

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
    row.calories = Math.round(day.nutrients.calories || 0);
    return row;
  });
  const calorieTarget = dvMap.calories || 0;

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
        <YAxis
          yAxisId="pct"
          domain={[0, (max: number) => Math.max(max, 100)]}
          tick={{ fontSize: 11, fill: '#64748b' }}
          tickFormatter={(v: number) => `${v}%`}
          ticks={[50, 100]}
        />
        <YAxis
          yAxisId="kcal"
          domain={[0, (max: number) => Math.max(max, calorieTarget)]}
          orientation="right"
          tick={{ fontSize: 11, fill: CALORIES_COLOR }}
          tickFormatter={(v: number) => `${v} kcal`}
          ticks={calorieTarget > 0 ? [calorieTarget] : undefined}
          width={72}
        />
        <ReferenceLine yAxisId="pct" y={50} stroke="#ef4444" strokeDasharray="6 3" />
        <ReferenceLine yAxisId="pct" y={100} stroke="#22c55e" strokeDasharray="6 3" />
        {calorieTarget > 0 && (
          <ReferenceLine yAxisId="kcal" y={calorieTarget} stroke={CALORIES_COLOR} strokeDasharray="6 3" />
        )}
        <Tooltip
          contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem' }}
          // `name` já é o label da linha; o que identifica a série é o dataKey
          formatter={(value, name, item) => [item.dataKey === 'calories' ? `${value} kcal` : `${value}%`, name]}
        />
        <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
        {MACRO_KEYS.map(macro => (
          <Line
            key={macro.key}
            yAxisId="pct"
            name={macro.label}
            type="monotone"
            dataKey={macro.key}
            stroke={macro.color}
            strokeWidth={2}
            dot={{ r: 4, fill: macro.color }}
            activeDot={{ r: 6 }}
          />
        ))}
        <Line
          yAxisId="kcal"
          name="Calorias"
          type="monotone"
          dataKey="calories"
          stroke={CALORIES_COLOR}
          strokeWidth={2}
          strokeDasharray="4 2"
          dot={{ r: 3, fill: CALORIES_COLOR }}
          activeDot={{ r: 5 }}
        />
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

      {renderCharts()}
    </S.Container>
  );
}

export default Home;
