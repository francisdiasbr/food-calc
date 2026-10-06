import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import * as S from './styles';
import { PERIODS, PERIOD_LABELS } from './constants';
import { MACRO_KEYS, VITAMIN_KEYS, MINERAL_KEYS } from '../../constants/chartNutrients';
import { DailyMealEntry } from '../../types';

type ChartMode = 'macros' | 'vitaminas' | 'minerais';

/** Gráfico cumulativo do dia (% do VD ao longo dos períodos), com alternador macros/vitaminas/minerais. */
export function DayChart({ dayEntries, dvMap }: { dayEntries: DailyMealEntry[]; dvMap: Record<string, number> }) {
  const [chartMode, setChartMode] = useState<ChartMode>('macros');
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
}
