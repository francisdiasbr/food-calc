import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import * as S from './styles';

interface Circumferences {
  waist?: number;
  hip?: number;
  chest?: number;
  abdomen?: number;
  leftArm?: number;
  rightArm?: number;
  leftThigh?: number;
  rightThigh?: number;
  leftCalf?: number;
  rightCalf?: number;
}

interface BodyMeasurement {
  _id: string;
  date: string;
  weight?: number;
  bodyFat?: number;
  leanMass?: number;
  fatMass?: number;
  bmi?: number;
  leanMassPercent?: number;
  rmr?: number;
  whr?: number;
  circumferences?: Circumferences;
}

interface DailySummary {
  date: string;
  nutrients: Record<string, number>;
}

function formatDateLabel(dateStr: string): string {
  const [, m, d] = dateStr.split('-');
  return `${d}/${m}`;
}

const CIRC_FIELDS: { key: keyof Circumferences; label: string }[] = [
  { key: 'chest', label: 'Peito' },
  { key: 'waist', label: 'Cintura' },
  { key: 'abdomen', label: 'Abdômen' },
  { key: 'hip', label: 'Quadril' },
  { key: 'leftArm', label: 'Braço E' },
  { key: 'rightArm', label: 'Braço D' },
  { key: 'leftThigh', label: 'Coxa E' },
  { key: 'rightThigh', label: 'Coxa D' },
  { key: 'leftCalf', label: 'Panturrilha E' },
  { key: 'rightCalf', label: 'Panturrilha D' },
];

function BodyTracker() {
  const [latest, setLatest] = useState<BodyMeasurement | null>(null);
  const [dailyData, setDailyData] = useState<DailySummary[]>([]);
  const [caloriePeriod, setCaloriePeriod] = useState<7 | 14 | 30>(14);

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchBody = async () => {
      try {
        const res = await fetch(`${base}/api/body`);
        if (res.ok) {
          const data: BodyMeasurement[] = await res.json();
          if (data.length > 0) setLatest(data[0]);
        }
      } catch { /* ignore */ }
    };
    fetchBody();
  }, [base]);

  useEffect(() => {
    const fetchDaily = async () => {
      try {
        const res = await fetch(`${base}/api/daily-meals/summary?days=${caloriePeriod}`);
        if (res.ok) setDailyData(await res.json());
      } catch { /* ignore */ }
    };
    fetchDaily();
  }, [base, caloriePeriod]);

  if (!latest) {
    return (
      <S.Container>
        <S.EmptyText>Nenhuma medição corporal registrada.</S.EmptyText>
      </S.Container>
    );
  }

  const rmr = latest.rmr ?? 0;
  const circ = latest.circumferences;

  // Chart: daily calories vs RMR
  const calorieChartData = dailyData.map(d => ({
    name: formatDateLabel(d.date),
    calories: Math.round(d.nutrients.calories || 0),
  }));
  const n = calorieChartData.length;
  const avgCalories = n > 0 ? Math.round(calorieChartData.reduce((s, d) => s + d.calories, 0) / n) : 0;
  const balance = rmr > 0 ? avgCalories - rmr : 0;

  return (
    <S.Container>
      {/* Summary card */}
      <S.LatestCard>
        {latest.weight != null && (
          <S.LatestItem>
            <S.LatestLabel>Peso</S.LatestLabel>
            <S.LatestValue>{latest.weight} kg</S.LatestValue>
          </S.LatestItem>
        )}
        {latest.bodyFat != null && (
          <S.LatestItem>
            <S.LatestLabel>Gordura</S.LatestLabel>
            <S.LatestValue>{latest.bodyFat}%</S.LatestValue>
          </S.LatestItem>
        )}
        {latest.leanMass != null && (
          <S.LatestItem>
            <S.LatestLabel>Massa magra</S.LatestLabel>
            <S.LatestValue>{latest.leanMass} kg</S.LatestValue>
          </S.LatestItem>
        )}
        {latest.bmi != null && (
          <S.LatestItem>
            <S.LatestLabel>IMC</S.LatestLabel>
            <S.LatestValue>{latest.bmi}</S.LatestValue>
          </S.LatestItem>
        )}
        {rmr > 0 && (
          <S.LatestItem>
            <S.LatestLabel>RMR</S.LatestLabel>
            <S.LatestValue>{rmr} kcal</S.LatestValue>
          </S.LatestItem>
        )}
        {latest.whr != null && (
          <S.LatestItem>
            <S.LatestLabel>WHR</S.LatestLabel>
            <S.LatestValue>{latest.whr}</S.LatestValue>
          </S.LatestItem>
        )}
      </S.LatestCard>

      {/* RMR vs Calories chart */}
      {rmr > 0 && n > 0 && (
        <S.ChartSection>
          <S.ChartHeader>
            <S.ChartTitle>Ingestão Calórica vs RMR</S.ChartTitle>
            <S.ChartToggle>
              {([7, 14, 30] as const).map(p => (
                <S.ChartToggleOption
                  key={p}
                  $active={caloriePeriod === p}
                  onClick={() => setCaloriePeriod(p)}
                >
                  {p}d
                </S.ChartToggleOption>
              ))}
            </S.ChartToggle>
          </S.ChartHeader>
          <S.BalanceRow>
            <S.BalanceItem>
              <S.BalanceLabel>Média diária</S.BalanceLabel>
              <S.BalanceValue>{avgCalories} kcal</S.BalanceValue>
            </S.BalanceItem>
            <S.BalanceItem>
              <S.BalanceLabel>RMR (basal)</S.BalanceLabel>
              <S.BalanceValue>{rmr} kcal</S.BalanceValue>
            </S.BalanceItem>
            <S.BalanceItem>
              <S.BalanceLabel>Balanço médio</S.BalanceLabel>
              <S.BalanceValue $color={balance > 0 ? '#f59e0b' : '#22c55e'}>
                {balance > 0 ? '+' : ''}{balance} kcal
              </S.BalanceValue>
            </S.BalanceItem>
          </S.BalanceRow>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={calorieChartData} margin={{ top: 8, right: 8, bottom: 4, left: -12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#64748b' }}
                interval={calorieChartData.length > 14 ? 2 : 0}
                angle={calorieChartData.length > 14 ? -45 : 0}
                textAnchor={calorieChartData.length > 14 ? 'end' : 'middle'}
                height={calorieChartData.length > 14 ? 50 : 30}
              />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip
                formatter={(value) => [`${value} kcal`, 'Ingerido']}
                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem' }}
                cursor={{ fill: 'rgba(139, 105, 20, 0.08)' }}
              />
              <ReferenceLine
                y={rmr}
                stroke="#ef4444"
                strokeDasharray="6 3"
                label={{ value: `RMR ${rmr}`, fill: '#ef4444', fontSize: 11, position: 'right' }}
              />
              <Bar dataKey="calories" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </S.ChartSection>
      )}

      {/* Body composition details */}
      <S.Section>
        <S.SectionTitle>Composição Corporal</S.SectionTitle>
        <S.DataGrid>
          {latest.weight != null && <S.DataItem><S.DataLabel>Peso</S.DataLabel><S.DataValue>{latest.weight} kg</S.DataValue></S.DataItem>}
          {latest.bodyFat != null && <S.DataItem><S.DataLabel>Gordura corporal</S.DataLabel><S.DataValue>{latest.bodyFat}%</S.DataValue></S.DataItem>}
          {latest.fatMass != null && <S.DataItem><S.DataLabel>Massa gorda</S.DataLabel><S.DataValue>{latest.fatMass} kg</S.DataValue></S.DataItem>}
          {latest.leanMassPercent != null && <S.DataItem><S.DataLabel>Massa livre de gordura</S.DataLabel><S.DataValue>{latest.leanMassPercent}%</S.DataValue></S.DataItem>}
          {latest.leanMass != null && <S.DataItem><S.DataLabel>Massa magra</S.DataLabel><S.DataValue>{latest.leanMass} kg</S.DataValue></S.DataItem>}
          {latest.bmi != null && <S.DataItem><S.DataLabel>IMC</S.DataLabel><S.DataValue>{latest.bmi}</S.DataValue></S.DataItem>}
          {rmr > 0 && <S.DataItem><S.DataLabel>RMR (taxa metabólica basal)</S.DataLabel><S.DataValue>{rmr} kcal</S.DataValue></S.DataItem>}
          {latest.whr != null && <S.DataItem><S.DataLabel>WHR (cintura-quadril)</S.DataLabel><S.DataValue>{latest.whr}</S.DataValue></S.DataItem>}
        </S.DataGrid>
      </S.Section>

      {/* Circumferences */}
      {circ && (
        <S.Section>
          <S.SectionTitle>Circunferências</S.SectionTitle>
          <S.DataGrid>
            {CIRC_FIELDS.map(f => {
              const val = circ[f.key];
              return val != null ? (
                <S.DataItem key={f.key}>
                  <S.DataLabel>{f.label}</S.DataLabel>
                  <S.DataValue>{val} cm</S.DataValue>
                </S.DataItem>
              ) : null;
            })}
          </S.DataGrid>
        </S.Section>
      )}

      <S.MeasurementDate>
        Medição de {latest.date.split('-').reverse().join('/')}
      </S.MeasurementDate>
    </S.Container>
  );
}

export default BodyTracker;
