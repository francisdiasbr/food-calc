import { useState, useEffect } from 'react';
import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import * as S from './styles';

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
  { key: 'sodium', label: 'Sódio', color: '#06b6d4' },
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

const DV: Record<string, number> = {
  vitaminA: 900, vitaminB1: 1.2, vitaminB2: 1.3, vitaminB3: 16, vitaminB6: 1.7,
  vitaminB12: 2.4, vitaminC: 90, vitaminD: 20, vitaminE: 15, vitaminK: 120, folate: 400,
  sodium: 2300, calcium: 1000, iron: 18, magnesium: 400, phosphorus: 1250, potassium: 3500,
  zinc: 11, copper: 0.9, manganese: 2.3, selenium: 55,
};

function HistoryChart() {
  const [historyPeriod, setHistoryPeriod] = useState<7 | 14 | 30>(7);
  const [historyData, setHistoryData] = useState<{ date: string; nutrients: Record<string, number> }[]>([]);
  const [historyMode, setHistoryMode] = useState<'calorias' | 'macros' | 'vitaminas' | 'minerais'>('calorias');

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${base}/api/daily-meals/summary?days=${historyPeriod}`);
        if (res.ok) setHistoryData(await res.json());
      } catch { /* ignore */ }
    };
    fetchHistory();
  }, [base, historyPeriod]);

  if (historyData.length <= 1) {
    return (
      <S.Container>
        <S.EmptyText>Sem dados suficientes para exibir o histórico. Registre ao menos 2 dias no Log.</S.EmptyText>
      </S.Container>
    );
  }

  const n = historyData.length;
  const chartData = historyData.map(d => {
    const [, m, day] = d.date.split('-');
    return { name: `${day}/${m}`, ...d.nutrients };
  });
  const avgCalories = Math.round(historyData.reduce((s, d) => s + (d.nutrients.calories || 0), 0) / n);

  const computeAvgDV = (defs: { key: string; label: string; color: string }[]) =>
    defs.map(d => {
      const total = historyData.reduce((s, day) => s + (day.nutrients[d.key] || 0), 0);
      const avgValue = total / n;
      const dv = DV[d.key] || 1;
      const pct = Math.round((avgValue / dv) * 100);
      return { ...d, pct };
    }).sort((a, b) => a.pct - b.pct);

  const xProps = {
    tick: { fontSize: 11, fill: '#64748b' },
    interval: chartData.length > 14 ? 2 : 0,
    angle: chartData.length > 14 ? -45 : 0,
    textAnchor: (chartData.length > 14 ? 'end' : 'middle') as 'end' | 'middle',
    height: chartData.length > 14 ? 50 : 30,
  };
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
    <S.Container>
      <S.Section>
        <S.ChartHeader>
          <S.Title>Histórico</S.Title>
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
          <S.AvgLabel>Média: {avgCalories} kcal/dia ({n} dias)</S.AvgLabel>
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
            {renderMicroAvg(VITAMIN_KEYS)}
          </>
        )}

        {historyMode === 'minerais' && (
          <>
            <S.MicroLegend>
              <S.MicroLegendItem $color="#ef4444">&#9679; &lt;50% — Deficiente</S.MicroLegendItem>
              <S.MicroLegendItem $color="#f59e0b">&#9679; 50–99% — Insuficiente</S.MicroLegendItem>
              <S.MicroLegendItem $color="#22c55e">&#9679; &ge;100% — Adequado</S.MicroLegendItem>
            </S.MicroLegend>
            {renderMicroAvg(MINERAL_KEYS)}
          </>
        )}
      </S.Section>
    </S.Container>
  );
}

export default HistoryChart;
