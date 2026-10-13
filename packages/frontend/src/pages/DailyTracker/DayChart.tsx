import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import * as S from './styles';
import { PERIODS } from '../../types';
import { PERIOD_LABELS } from './constants';
import { MACRO_KEYS, VITAMIN_KEYS, MINERAL_KEYS } from '../../constants/chartNutrients';
import { DailyMealEntry } from '../../types';
import { findNutrient } from '../../utils/nutrients';

type ChartMode = 'macros' | 'minerais' | 'vitaminas';

interface ChartSeries {
  color: string;
  /** Só as vitaminas têm: "Vitamina A (Retinol)", usado no tooltip */
  fullLabel?: string;
  key: string;
  label: string;
}

/** Alternador do gráfico, na ordem de exibição */
const CHART_MODES: { label: string; mode: ChartMode; series: ChartSeries[] }[] = [
  { label: 'Macros', mode: 'macros', series: MACRO_KEYS },
  { label: 'Vitaminas', mode: 'vitaminas', series: VITAMIN_KEYS },
  { label: 'Minerais', mode: 'minerais', series: MINERAL_KEYS },
];

interface DayChartProps {
  dayEntries: DailyMealEntry[];
  dvMap: Record<string, number>;
}

/** Gráfico cumulativo do dia (% do VD ao longo dos períodos), com alternador macros/vitaminas/minerais. */
export function DayChart({ dayEntries, dvMap }: DayChartProps) {
  const [chartMode, setChartMode] = useState<ChartMode>('macros');
  const nutrientKeys = CHART_MODES.find(m => m.mode === chartMode)!.series;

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
          const n = findNutrient(e.nutrients, nk.key);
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
          {CHART_MODES.map(({ label, mode }) => (
            <S.ChartToggleOption
              key={mode}
              $active={chartMode === mode}
              onClick={() => setChartMode(mode)}
            >
              {label}
            </S.ChartToggleOption>
          ))}
        </S.ChartToggle>
      </S.ChartHeader>
      <ResponsiveContainer height={280} width="100%">
        <LineChart data={chartData} margin={{ bottom: 4, left: -12, right: 24, top: 8 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
          <XAxis
            dataKey="name"
            interval={0}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickFormatter={(v: number) => `${v}%`}
          />
          <ReferenceLine label={{ fill: '#ef4444', fontSize: 11, position: 'right', value: '50%' }} stroke="#ef4444" strokeDasharray="6 3" y={50} />
          <ReferenceLine label={{ fill: '#a3e635', fontSize: 11, position: 'right', value: '100%' }} stroke="#a3e635" strokeDasharray="6 3" y={100} />
          <Tooltip
            allowEscapeViewBox={{ x: false, y: true }}
            content={({ active, label, payload }) => {
              if (!active || !payload || payload.length === 0) return null;
              const sorted = [...payload]
                .filter(p => p.value !== null && p.value !== undefined)
                .sort((a, b) => Number(b.value) - Number(a.value));
              const above = sorted.filter(p => Number(p.value) >= 50);
              const below = sorted.filter(p => Number(p.value) < 50);
              const renderRow = (p: typeof sorted[0]) => {
                const nk = nutrientKeys.find(n => n.key === p.dataKey);
                const tooltipLabel = nk?.fullLabel || nk?.label || String(p.dataKey);
                return (
                  <p key={String(p.dataKey)} style={{ color: p.color, margin: '2px 0' }}>
                    {tooltipLabel}: {p.value}%
                  </p>
                );
              };
              return (
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, padding: '8px 12px' }}>
                  {label && <p style={{ color: '#1e293b', fontWeight: 600, margin: '0' }}>{label}</p>}
                  {above.length > 0 && <div style={{ marginTop: 16 }}>{above.map(renderRow)}</div>}
                  {below.length > 0 && <div style={{ marginTop: (above.length > 0 || label) ? 16 : 4 }}>{below.map(renderRow)}</div>}
                </div>
              );
            }}
            position={{ y: 0 }}
            wrapperStyle={{ zIndex: 10 }}
          />
          <Legend wrapperStyle={{ fontSize: '0.75rem', fontWeight: 700 }} />
          {nutrientKeys.map(nk => (
            <Line
              key={nk.key}
              activeDot={{ r: 6 }}
              connectNulls
              dataKey={nk.key}
              dot={{ fill: nk.color, r: 4 }}
              name={nk.label}
              stroke={nk.color}
              strokeWidth={2}
              type="monotone"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </S.ChartSection>
  );
}
