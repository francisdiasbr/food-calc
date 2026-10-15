import { useState } from 'react';
import { useLoadData } from '../app/hooks/useLoadData';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine, Rectangle } from 'recharts';
import type { BarShapeProps } from 'recharts';
import * as S from './styles';
import { avgNutrient } from '../nutrition/summary';
import { DaySummary } from '../dailyTracker/types';
import { MACRO_KEYS, VITAMIN_KEYS, MINERAL_KEYS } from '../nutrition/chartNutrients';
import { ADEQUACY_LEVELS, getAdequacyColor, isAdequate } from '../nutrition/adequacy';
import dailyMealsService from '../dailyTracker/service/DailyMealsService';
import { useDvMap } from '../profile/ProfileContext';
import { percentOfDv } from '../nutrition/nutrients';

const FOOD_SUGGESTIONS: Record<string, { food: string; qty: string }[]> = {
  calcium:    [{ food: 'leite', qty: '200ml' }, { food: 'iogurte', qty: '170g' }, { food: 'queijo', qty: '30g' }],
  copper:     [{ food: 'castanha-do-pará', qty: '2 und' }, { food: 'amêndoas', qty: '30g' }, { food: 'cogumelo', qty: '100g' }],
  iron:       [{ food: 'carne vermelha', qty: '100g' }, { food: 'feijão', qty: '100g' }, { food: 'lentilha', qty: '100g' }],
  magnesium:  [{ food: 'amêndoas', qty: '30g' }, { food: 'feijão preto', qty: '100g' }, { food: 'arroz integral', qty: '100g' }],
  manganese:  [{ food: 'aveia', qty: '40g' }, { food: 'arroz integral', qty: '100g' }, { food: 'abacaxi', qty: '100g' }],
  phosphorus: [{ food: 'frango', qty: '100g' }, { food: 'leite', qty: '200ml' }, { food: 'feijão', qty: '100g' }],
  potassium:  [{ food: 'batata inglesa', qty: '150g' }, { food: 'banana', qty: '1 média' }, { food: 'abacate', qty: '100g' }],
  selenium:   [{ food: 'castanha-do-pará', qty: '1 und' }, { food: 'atum', qty: '100g' }, { food: 'ovos', qty: '2 und' }],
  vitaminA:   [{ food: 'cenoura', qty: '½ média' }, { food: 'batata-doce', qty: '100g' }, { food: 'manga', qty: '100g' }],
  vitaminB1:  [{ food: 'carne de porco', qty: '100g' }, { food: 'sementes de girassol', qty: '30g' }, { food: 'feijão preto', qty: '100g' }],
  vitaminB12: [{ food: 'carne moída', qty: '100g' }, { food: 'atum', qty: '100g' }, { food: 'leite', qty: '200ml' }],
  vitaminB2:  [{ food: 'leite integral', qty: '200ml' }, { food: 'ovos', qty: '2 und' }, { food: 'amêndoas', qty: '30g' }],
  vitaminB3:  [{ food: 'frango grelhado', qty: '100g' }, { food: 'atum', qty: '100g' }, { food: 'amendoim', qty: '30g' }],
  vitaminB5:  [{ food: 'abacate', qty: '100g' }, { food: 'cogumelo', qty: '100g' }, { food: 'frango', qty: '100g' }],
  vitaminB6:  [{ food: 'frango', qty: '100g' }, { food: 'banana', qty: '1 média' }, { food: 'atum', qty: '100g' }],
  vitaminB7:  [{ food: 'ovos', qty: '2 und' }, { food: 'amêndoas', qty: '30g' }, { food: 'salmão', qty: '100g' }],
  vitaminB8:  [{ food: 'ovos', qty: '2 und' }, { food: 'fígado bovino', qty: '100g' }, { food: 'soja cozida', qty: '100g' }],
  vitaminB9:  [{ food: 'feijão preto', qty: '100g' }, { food: 'lentilha', qty: '100g' }, { food: 'espinafre', qty: '100g' }],
  vitaminC:   [{ food: 'laranja', qty: '1 média' }, { food: 'kiwi', qty: '1 und' }, { food: 'pimentão vermelho', qty: '50g' }],
  vitaminD:   [{ food: 'salmão', qty: '100g' }, { food: 'atum', qty: '100g' }, { food: 'ovo', qty: '2 und' }],
  vitaminE:   [{ food: 'amêndoas', qty: '30g' }, { food: 'abacate', qty: '100g' }, { food: 'óleo de girassol', qty: '10ml' }],
  vitaminK:   [{ food: 'couve', qty: '50g' }, { food: 'espinafre', qty: '50g' }, { food: 'brócolis', qty: '100g' }],
  zinc:       [{ food: 'carne vermelha', qty: '100g' }, { food: 'sementes de abóbora', qty: '30g' }, { food: 'feijão', qty: '100g' }],
};

type ChartSeries = typeof MACRO_KEYS[number];

const HISTORY_MODES = ['macros', 'vitaminas', 'minerais'] as const;

type HistoryMode = typeof HISTORY_MODES[number];

interface NutrientAvg {
  altName?: string;
  key: string;
  label: string;
  pct: number;
}

interface DeficiencySuggestionsProps {
  defs: NutrientAvg[];
}

function DeficiencySuggestions({ defs }: DeficiencySuggestionsProps) {
  const deficient = defs.filter(d => !isAdequate(d.pct) && FOOD_SUGGESTIONS[d.key]);
  if (deficient.length === 0) return null;

  return (
    <S.SuggestionsCard>
      <S.SuggestionsTitle>Sugestões para amenizar deficiências</S.SuggestionsTitle>
      {deficient.map(d => (
        <S.SuggestionRow key={d.key}>
          <S.SuggestionNutrient $color={getAdequacyColor(d.pct)}>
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
  const dvMap = useDvMap();
  const { data: historyData } = useLoadData({ initial: [] as DaySummary[], loadData: () => dailyMealsService.loadLastDays(7) });
  const [historyMode, setHistoryMode] = useState<HistoryMode>('macros');

  if (historyData.length <= 1) {
    return (
      <S.Container>
        <S.EmptyText>Sem dados suficientes para exibir o histórico. Registre ao menos 2 dias no Log.</S.EmptyText>
      </S.Container>
    );
  }

  const n = historyData.length;
  const avgCalories = Math.round(avgNutrient(historyData, 'calories'));

  const computeAvgDV = (defs: ChartSeries[]) =>
    defs.map(d => ({ ...d, pct: percentOfDv(avgNutrient(historyData, d.key), dvMap[d.key] || 1) }));

  const xProps = {
    height: 30,
    interval: 0,
    tick: { fill: '#64748b', fontSize: 11 },
  };
  const tooltipStyle = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem' };

  // Vitaminas e minerais: média do período em barras, legenda de adequação e sugestões
  const renderMicros = (defs: ChartSeries[]) => {
    const data = computeAvgDV(defs);
    return (
      <>
        <S.MicroLegend>
          {ADEQUACY_LEVELS.map(level => (
            <S.MicroLegendItem key={level.label} $color={level.color}>&#9679; {level.label}</S.MicroLegendItem>
          ))}
        </S.MicroLegend>
        <ResponsiveContainer height={Math.max(200, data.length * 36)} width="100%">
          <BarChart data={data} layout="vertical" margin={{ bottom: 4, left: 4, right: 24, top: 4 }}>
            <CartesianGrid horizontal={false} stroke="#e2e8f0" strokeDasharray="3 3" />
            <XAxis tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v: number) => `${v}%`} type="number" />
            <YAxis dataKey="label" tick={{ fill: '#1e293b', fontSize: 12 }} type="category" width={70} />
            <ReferenceLine stroke="#c44" strokeDasharray="6 3" x={100} />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value) => [`${value}%`, '% VD médio']}
            />
            {/* Cor de cada barra pela faixa de adequação (`shape` substitui o Cell, deprecado no Recharts 3) */}
            <Bar
              dataKey="pct"
              radius={[0, 4, 4, 0]}
              shape={(props: BarShapeProps) => <Rectangle {...props} fill={getAdequacyColor((props.payload as { pct: number }).pct)} />}
            />
          </BarChart>
        </ResponsiveContainer>
        <DeficiencySuggestions defs={data} />
      </>
    );
  };

  return (
    <S.Container>
      <S.Section>
        <S.ChartHeader>
          <S.Title>Histórico</S.Title>
          <S.ChartToggle>
            {HISTORY_MODES.map(mode => (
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
          const macroPctData = historyData.map(d => {
            const [, m, day] = d.date.split('-');
            const row: Record<string, string | number> = { name: `${day}/${m}` };
            for (const mk of MACRO_KEYS) {
              row[mk.key] = percentOfDv(d.nutrients[mk.key] || 0, dvMap[mk.key] || 1);
            }
            return row;
          });
          return (
            <ResponsiveContainer height={280} width="100%">
              <LineChart data={macroPctData} margin={{ bottom: 4, left: -12, right: 24, top: 8 }}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis dataKey="name" {...xProps} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v: number) => `${v}%`} />
                <ReferenceLine label={{ fill: '#ef4444', fontSize: 11, position: 'right', value: '50%' }} stroke="#ef4444" strokeDasharray="6 3" y={50} />
                <ReferenceLine label={{ fill: '#a3e635', fontSize: 11, position: 'right', value: '100%' }} stroke="#a3e635" strokeDasharray="6 3" y={100} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, name) => {
                    const mk = MACRO_KEYS.find(m => m.key === String(name));
                    return [`${value}%`, mk?.label || String(name)];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
                {MACRO_KEYS.map(mk => (
                  <Line
                    key={mk.key}
                    activeDot={{ r: 6 }}
                    dataKey={mk.key}
                    dot={{ fill: mk.color, r: 4 }}
                    name={mk.label}
                    stroke={mk.color}
                    strokeWidth={2}
                    type="monotone"
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          );
        })()}

        {historyMode === 'vitaminas' && renderMicros(VITAMIN_KEYS)}

        {historyMode === 'minerais' && renderMicros(MINERAL_KEYS)}
      </S.Section>
    </S.Container>
  );
}

export default HistoryChart;
