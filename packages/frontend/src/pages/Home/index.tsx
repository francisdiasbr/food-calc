import { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, Legend, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { NUTRIENT_DEF_BY_KEY, NUTRIENT_SECTIONS } from '../../nutrientDefs';
import dailyMealsService from '../../services/DailyMealsService';
import { useDvMap } from '../../dv/DvContext';
import NutrientRing from './NutrientRing';
import * as S from './styles';
import { CALORIES_COLOR, RANGE_PRESETS, SUMMARY_DAYS } from './constants';
import { MACRO_KEYS } from '../../constants/chartNutrients';
import { shiftDays, todayISO } from '../../utils/date';
import { ADEQUACY_LEVELS } from '../../utils/adequacy';
import { avgNutrient } from '../../utils/summary';
import { DaySummary } from '../../types';
import { percentOfDv } from '../../utils/nutrients';

interface NutrientPercent {
  avgValue: number;
  key: string;
  label: string;
  percent: number;
  shortLabel: string;
  unit: string;
}

// "Vitamina B5 (Ác. Pantotênico)" -> "Vitamina B5", para caber no card
const shortenLabel = (label: string) => label.replace(/\s*\(.*\)\s*$/, '');

// Data de N dias atrás, incluindo hoje (N=7 -> hoje e os 6 anteriores)
const daysAgoISO = (n: number) => shiftDays(todayISO(), -(n - 1));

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
      setSummary(await dailyMealsService.loadSummary(from, to));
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
      .map(key => NUTRIENT_DEF_BY_KEY.get(key))
      .filter((def): def is NonNullable<typeof def> => !!def && (dvMap[def.key] ?? 0) > 0)
      .map(def => {
        const avgValue = avgNutrient(summary, def.key);
        return {
          avgValue: parseFloat(avgValue.toFixed(2)),
          key: def.key,
          label: def.label,
          percent: percentOfDv(avgValue, dvMap[def.key]),
          shortLabel: shortenLabel(def.label),
          unit: def.unit,
        };
      });

  const avgCalories = Math.round(avgNutrient(summary, 'calories'));

  // Macros: % do VD por dia, uma linha por macro
  const macroPerDay = summary.map(day => {
    const [, month, dayOfMonth] = day.date.split('-');
    const row: Record<string, string | number> = { name: `${dayOfMonth}/${month}` };
    for (const macro of MACRO_KEYS) {
      row[macro.key] = percentOfDv(day.nutrients[macro.key] || 0, dvMap[macro.key] || 1);
    }
    row.calories = Math.round(day.nutrients.calories || 0);
    return row;
  });
  const calorieTarget = dvMap.calories || 0;

  const renderMacroChart = () => (
    <ResponsiveContainer height={280} width="100%">
      <LineChart data={macroPerDay} margin={{ bottom: 4, left: -12, right: 24, top: 8 }}>
        <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
        <XAxis
          dataKey="name"
          height={30}
          interval={days > 12 ? Math.ceil(days / 12) - 1 : 0}
          tick={{ fill: '#64748b', fontSize: 11 }}
        />
        <YAxis
          domain={[0, (max: number) => Math.max(max, 100)]}
          tick={{ fill: '#64748b', fontSize: 11 }}
          tickFormatter={(v: number) => `${v}%`}
          ticks={[50, 100]}
          yAxisId="pct"
        />
        <YAxis
          domain={[0, (max: number) => Math.max(max, calorieTarget)]}
          orientation="right"
          tick={{ fill: CALORIES_COLOR, fontSize: 11 }}
          tickFormatter={(v: number) => `${v} kcal`}
          ticks={calorieTarget > 0 ? [calorieTarget] : undefined}
          width={72}
          yAxisId="kcal"
        />
        <ReferenceLine stroke="#ef4444" strokeDasharray="6 3" y={50} yAxisId="pct" />
        <ReferenceLine stroke="#22c55e" strokeDasharray="6 3" y={100} yAxisId="pct" />
        {calorieTarget > 0 && (
          <ReferenceLine stroke={CALORIES_COLOR} strokeDasharray="6 3" y={calorieTarget} yAxisId="kcal" />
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
            activeDot={{ r: 6 }}
            dataKey={macro.key}
            dot={{ fill: macro.color, r: 4 }}
            name={macro.label}
            stroke={macro.color}
            strokeWidth={2}
            type="monotone"
            yAxisId="pct"
          />
        ))}
        <Line
          activeDot={{ r: 5 }}
          dataKey="calories"
          dot={{ fill: CALORIES_COLOR, r: 3 }}
          name="Calorias"
          stroke={CALORIES_COLOR}
          strokeDasharray="4 2"
          strokeWidth={2}
          type="monotone"
          yAxisId="kcal"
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
      <S.DateInput max={to} onChange={(e) => setFrom(e.target.value)} type="date" value={from} />
      <S.RangeSeparator>até</S.RangeSeparator>
      <S.DateInput max={todayISO()} min={from} onChange={(e) => setTo(e.target.value)} type="date" value={to} />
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
