import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import * as S from './styles';
import { monthKey } from '../../../app/util/date';
import { Receipt } from '../../types';
import { formatMonth, formatMonthShort, formatBRL } from '../../helpers';

export interface MonthPoint {
  count: number;
  label: string;
  month: string;
  total: number;
}

export function buildMonthlyExpenses(receipts: Receipt[]): MonthPoint[] {
  const byMonth = new Map<string, { count: number; total: number }>();

  receipts.forEach(r => {
    const month = monthKey(new Date(r.issuedAt));
    const entry = byMonth.get(month) ?? { count: 0, total: 0 };
    byMonth.set(month, { count: entry.count + 1, total: entry.total + r.total });
  });

  return [...byMonth.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, { count, total }]) => ({ count, label: formatMonthShort(month), month, total }));
}

export function ExpensesTooltip({ active, payload }: { active?: boolean; payload?: { payload: MonthPoint }[] }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <S.ChartTooltip>
      <S.ChartTooltipLabel>{formatMonth(point.month)}</S.ChartTooltipLabel>
      <S.ChartTooltipValue>{formatBRL(point.total)}</S.ChartTooltipValue>
      <S.ChartTooltipMeta>{point.count} {point.count === 1 ? 'nota' : 'notas'}</S.ChartTooltipMeta>
    </S.ChartTooltip>
  );
}

export function ExpensesChart({ data }: { data: MonthPoint[] }) {
  const average = data.reduce((sum, p) => sum + p.total, 0) / data.length;

  return (
    <S.ChartCard>
      <S.ChartHeader>
        <div>
          <S.ChartTitle>Despesas por mês</S.ChartTitle>
          <div><S.ChartSubtitle>{data.length} {data.length === 1 ? 'mês' : 'meses'} com notas registradas</S.ChartSubtitle></div>
        </div>
        <S.ChartAvg>Média: {formatBRL(average)}/mês</S.ChartAvg>
      </S.ChartHeader>

      <ResponsiveContainer height={240} width="100%">
        <LineChart data={data} margin={{ bottom: 4, left: 4, right: 16, top: 8 }}>
          <CartesianGrid stroke="#EDE7F5" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" height={28} interval={0} tick={{ fill: '#64748b', fontSize: 11 }} />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)}
            width={56}
          />
          <ReferenceLine stroke="#C05470" strokeDasharray="6 3" strokeOpacity={0.5} y={average} />
          <Tooltip content={<ExpensesTooltip />} cursor={{ stroke: '#DDD5EA' }} />
          <Line
            activeDot={{ r: 6 }}
            dataKey="total"
            dot={{ fill: '#fff', r: 4, stroke: '#C05470', strokeWidth: 2 }}
            stroke="#C05470"
            strokeWidth={2}
            type="monotone"
          />
        </LineChart>
      </ResponsiveContainer>
    </S.ChartCard>
  );
}
