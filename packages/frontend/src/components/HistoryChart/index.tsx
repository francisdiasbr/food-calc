import { useState, useEffect } from 'react';
import { BarChart, Bar, Cell, LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import * as S from './styles';

const VITAMIN_KEYS = [
  { key: 'vitaminA',   label: 'A',         altName: 'Retinol',           color: '#ef4444' },
  { key: 'vitaminB1',  label: 'B1',        altName: 'Tiamina',           color: '#94a3b8' },
  { key: 'vitaminB2',  label: 'B2',        altName: 'Riboflavina',       color: '#f59e0b' },
  { key: 'vitaminB3',  label: 'B3',        altName: 'Niacina',           color: '#eab308' },
  { key: 'vitaminB5',  label: 'B5',        altName: 'Ác. Pantotênico',   color: '#ec4899' },
  { key: 'vitaminB6',  label: 'B6',        altName: 'Piridoxina',        color: '#84cc16' },
  { key: 'vitaminB7',  label: 'B7',        altName: 'Biotina',           color: '#34d399' },
  { key: 'vitaminB8',  label: 'B8',        altName: 'Colina',            color: '#a3e635' },
  { key: 'vitaminB9',  label: 'B9',        altName: 'Folato',            color: '#8b5cf6' },
  { key: 'vitaminB12', label: 'B12',       altName: 'Cobalamina',        color: '#22c55e' },
  { key: 'vitaminC',   label: 'C',         altName: 'Ác. Ascórbico',     color: '#f97316' },
  { key: 'vitaminD',   label: 'D',         altName: 'Calciferol',        color: '#06b6d4' },
  { key: 'vitaminE',   label: 'E',         altName: 'Tocoferol',         color: '#3b82f6' },
  { key: 'vitaminK',   label: 'K',         altName: 'Filoquinona',       color: '#6366f1' },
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

const FOOD_SUGGESTIONS: Record<string, { food: string; qty: string }[]> = {
  vitaminA:   [{ food: 'cenoura', qty: '½ média' }, { food: 'batata-doce', qty: '100g' }, { food: 'manga', qty: '100g' }],
  vitaminB1:  [{ food: 'carne de porco', qty: '100g' }, { food: 'sementes de girassol', qty: '30g' }, { food: 'feijão preto', qty: '100g' }],
  vitaminB2:  [{ food: 'leite integral', qty: '200ml' }, { food: 'ovos', qty: '2 und' }, { food: 'amêndoas', qty: '30g' }],
  vitaminB3:  [{ food: 'frango grelhado', qty: '100g' }, { food: 'atum', qty: '100g' }, { food: 'amendoim', qty: '30g' }],
  vitaminB5:  [{ food: 'abacate', qty: '100g' }, { food: 'cogumelo', qty: '100g' }, { food: 'frango', qty: '100g' }],
  vitaminB6:  [{ food: 'frango', qty: '100g' }, { food: 'banana', qty: '1 média' }, { food: 'atum', qty: '100g' }],
  vitaminB7:  [{ food: 'ovos', qty: '2 und' }, { food: 'amêndoas', qty: '30g' }, { food: 'salmão', qty: '100g' }],
  vitaminB8:  [{ food: 'ovos', qty: '2 und' }, { food: 'fígado bovino', qty: '100g' }, { food: 'soja cozida', qty: '100g' }],
  vitaminB12: [{ food: 'carne moída', qty: '100g' }, { food: 'atum', qty: '100g' }, { food: 'leite', qty: '200ml' }],
  vitaminC:   [{ food: 'laranja', qty: '1 média' }, { food: 'kiwi', qty: '1 und' }, { food: 'pimentão vermelho', qty: '50g' }],
  vitaminD:   [{ food: 'salmão', qty: '100g' }, { food: 'atum', qty: '100g' }, { food: 'ovo', qty: '2 und' }],
  vitaminE:   [{ food: 'amêndoas', qty: '30g' }, { food: 'abacate', qty: '100g' }, { food: 'óleo de girassol', qty: '10ml' }],
  vitaminK:   [{ food: 'couve', qty: '50g' }, { food: 'espinafre', qty: '50g' }, { food: 'brócolis', qty: '100g' }],
  vitaminB9:  [{ food: 'feijão preto', qty: '100g' }, { food: 'lentilha', qty: '100g' }, { food: 'espinafre', qty: '100g' }],
  calcium:    [{ food: 'leite', qty: '200ml' }, { food: 'iogurte', qty: '170g' }, { food: 'queijo', qty: '30g' }],
  iron:       [{ food: 'carne vermelha', qty: '100g' }, { food: 'feijão', qty: '100g' }, { food: 'lentilha', qty: '100g' }],
  magnesium:  [{ food: 'amêndoas', qty: '30g' }, { food: 'feijão preto', qty: '100g' }, { food: 'arroz integral', qty: '100g' }],
  phosphorus: [{ food: 'frango', qty: '100g' }, { food: 'leite', qty: '200ml' }, { food: 'feijão', qty: '100g' }],
  potassium:  [{ food: 'batata inglesa', qty: '150g' }, { food: 'banana', qty: '1 média' }, { food: 'abacate', qty: '100g' }],
  zinc:       [{ food: 'carne vermelha', qty: '100g' }, { food: 'sementes de abóbora', qty: '30g' }, { food: 'feijão', qty: '100g' }],
  copper:     [{ food: 'castanha-do-pará', qty: '2 und' }, { food: 'amêndoas', qty: '30g' }, { food: 'cogumelo', qty: '100g' }],
  manganese:  [{ food: 'aveia', qty: '40g' }, { food: 'arroz integral', qty: '100g' }, { food: 'abacaxi', qty: '100g' }],
  selenium:   [{ food: 'castanha-do-pará', qty: '1 und' }, { food: 'atum', qty: '100g' }, { food: 'ovos', qty: '2 und' }],
};

const DV: Record<string, number> = {
  vitaminA: 900, vitaminB1: 1.2, vitaminB2: 1.3, vitaminB3: 16, vitaminB5: 5, vitaminB6: 1.7, vitaminB7: 30, vitaminB8: 550,
  vitaminB12: 2.4, vitaminC: 90, vitaminD: 20, vitaminE: 15, vitaminK: 120, vitaminB9: 400,
  sodium: 2300, calcium: 1000, iron: 18, magnesium: 400, phosphorus: 1250, potassium: 3500,
  zinc: 11, copper: 0.9, manganese: 2.3, selenium: 55,
};

function DeficiencySuggestions({ defs }: { defs: { key: string; label: string; altName?: string; pct: number }[] }) {
  const deficient = defs.filter(d => d.pct < 100 && FOOD_SUGGESTIONS[d.key]);
  if (deficient.length === 0) return null;

  return (
    <S.SuggestionsCard>
      <S.SuggestionsTitle>Sugestões para amenizar deficiências</S.SuggestionsTitle>
      {deficient.map(d => (
        <S.SuggestionRow key={d.key}>
          <S.SuggestionNutrient $color={d.pct < 50 ? '#ef4444' : '#f59e0b'}>
            ● {d.label}{d.altName && <S.SuggestionAltName> {d.altName}</S.SuggestionAltName>} <span>{d.pct}% VD</span>
          </S.SuggestionNutrient>
          <S.FoodList>
            {FOOD_SUGGESTIONS[d.key].map(s => (
              <S.FoodChip key={s.food}>
                <strong>{s.food}</strong> — {s.qty}
              </S.FoodChip>
            ))}
          </S.FoodList>
        </S.SuggestionRow>
      ))}
    </S.SuggestionsCard>
  );
}

function HistoryChart() {
  const [historyData, setHistoryData] = useState<{ date: string; nutrients: Record<string, number> }[]>([]);
  const [historyMode, setHistoryMode] = useState<'macros' | 'vitaminas' | 'minerais'>('macros');

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${base}/api/daily-meals/summary?days=7`);
        if (res.ok) setHistoryData(await res.json());
      } catch { /* ignore */ }
    };
    fetchHistory();
  }, [base]);

  if (historyData.length <= 1) {
    return (
      <S.Container>
        <S.EmptyText>Sem dados suficientes para exibir o histórico. Registre ao menos 2 dias no Log.</S.EmptyText>
      </S.Container>
    );
  }

  const n = historyData.length;
  const avgCalories = Math.round(historyData.reduce((s, d) => s + (d.nutrients.calories || 0), 0) / 7);

  const computeAvgDV = (defs: { key: string; label: string; color: string }[]) =>
    defs.map(d => {
      const total = historyData.reduce((s, day) => s + (day.nutrients[d.key] || 0), 0);
      const avgValue = total / n;
      const dv = DV[d.key] || 1;
      const pct = Math.round((avgValue / dv) * 100);
      return { ...d, pct };
    });

  const xProps = {
    tick: { fontSize: 11, fill: '#64748b' },
    interval: 0,
    height: 30,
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
            {(['macros', 'vitaminas', 'minerais'] as const).map(mode => (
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

        <S.ChartHeader style={{ marginBottom: 8 }}>
          <S.AvgLabel>Média: {avgCalories} kcal/dia ({n} dias)</S.AvgLabel>
        </S.ChartHeader>

        {historyMode === 'macros' && (() => {
          const MACRO_DV: Record<string, number> = { protein: 50, carbs: 300, fat: 65, fiber: 25 };
          const MACRO_KEYS = [
            { key: 'protein', label: 'Proteína',     color: '#ef4444' },
            { key: 'carbs',   label: 'Carboidratos', color: '#f59e0b' },
            { key: 'fat',     label: 'Gordura',      color: '#6366f1' },
            { key: 'fiber',   label: 'Fibra',        color: '#22c55e' },
          ];
          const macroPctData = historyData.map(d => {
            const [, m, day] = d.date.split('-');
            const row: Record<string, string | number> = { name: `${day}/${m}` };
            for (const mk of MACRO_KEYS) {
              row[mk.key] = Math.round(((d.nutrients[mk.key] || 0) / MACRO_DV[mk.key]) * 100);
            }
            return row;
          });
          return (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={macroPctData} margin={{ top: 8, right: 24, bottom: 4, left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" {...xProps} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v: number) => `${v}%`} />
                <ReferenceLine y={50}  stroke="#ef4444" strokeDasharray="6 3" label={{ value: '50%',  fill: '#ef4444', fontSize: 11, position: 'right' }} />
                <ReferenceLine y={100} stroke="#a3e635" strokeDasharray="6 3" label={{ value: '100%', fill: '#a3e635', fontSize: 11, position: 'right' }} />
                <Tooltip
                  formatter={(value, name) => {
                    const mk = MACRO_KEYS.find(m => m.key === String(name));
                    return [`${value}%`, mk?.label || String(name)];
                  }}
                  contentStyle={tooltipStyle}
                />
                <Legend
                  payload={MACRO_KEYS.map(mk => ({ value: mk.label, type: 'line' as const, color: mk.color, id: mk.key }))}
                  wrapperStyle={{ fontSize: '0.75rem' }}
                />
                {MACRO_KEYS.map(mk => (
                  <Line
                    key={mk.key}
                    type="monotone"
                    dataKey={mk.key}
                    stroke={mk.color}
                    strokeWidth={2}
                    dot={{ r: 4, fill: mk.color }}
                    activeDot={{ r: 6 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          );
        })()}

        {historyMode === 'vitaminas' && (
          <>
            <S.MicroLegend>
              <S.MicroLegendItem $color="#ef4444">&#9679; &lt;50% — Deficiente</S.MicroLegendItem>
              <S.MicroLegendItem $color="#f59e0b">&#9679; 50–99% — Insuficiente</S.MicroLegendItem>
              <S.MicroLegendItem $color="#22c55e">&#9679; &ge;100% — Adequado</S.MicroLegendItem>
            </S.MicroLegend>
            {renderMicroAvg(VITAMIN_KEYS)}
            <DeficiencySuggestions defs={computeAvgDV(VITAMIN_KEYS)} />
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
            <DeficiencySuggestions defs={computeAvgDV(MINERAL_KEYS)} />
          </>
        )}
      </S.Section>
    </S.Container>
  );
}

export default HistoryChart;
