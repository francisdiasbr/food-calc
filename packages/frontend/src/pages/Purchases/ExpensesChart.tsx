import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import * as S from './styles';
import { monthKey } from '../../utils/date';
import { Receipt } from './types';
import { formatMonth, formatMonthShort, formatBRL } from './helpers';

export interface MonthPoint {
  month: string;
  label: string;
  total: number;
  count: number;
}

export function buildMonthlyExpenses(receipts: Receipt[]): MonthPoint[] {
  const byMonth = new Map<string, { total: number; count: number }>();

  receipts.forEach(r => {
    const d = new Date(r.issuedAt);
    const month = monthKey(d);
    const entry = byMonth.get(month) ?? { total: 0, count: 0 };
    byMonth.set(month, { total: entry.total + r.total, count: entry.count + 1 });
  });

  return [...byMonth.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, { total, count }]) => ({ month, label: formatMonthShort(month), total, count }));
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

      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EDE7F5" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} height={28} />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748b' }}
            width={56}
            tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)}
          />
          <ReferenceLine y={average} stroke="#C05470" strokeDasharray="6 3" strokeOpacity={0.5} />
          <Tooltip content={<ExpensesTooltip />} cursor={{ stroke: '#DDD5EA' }} />
          <Line
            type="monotone"
            dataKey="total"
            stroke="#C05470"
            strokeWidth={2}
            dot={{ r: 4, fill: '#fff', stroke: '#C05470', strokeWidth: 2 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </S.ChartCard>
  );
}
