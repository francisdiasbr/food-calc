import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MACRO_KEYS } from '../../../nutrition/chartNutrients';
import { CALORIES_COLOR } from '../../constants';

interface Props {
  /** Meta calórica do perfil; vira o eixo e a linha de referência da direita. */
  calorieTarget: number;
  data: Record<string, string | number>[];
}

/** Macros como % do alvo por dia (eixo da esquerda) e calorias (eixo da direita). */
export function MacroChart({ calorieTarget, data }: Props) {
  const days = data.length;
  return (
    <ResponsiveContainer height={280} width="100%">
      <LineChart data={data} margin={{ bottom: 4, left: -12, right: 24, top: 8 }}>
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
}
