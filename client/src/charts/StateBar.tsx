import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from 'recharts';
import Card from '@/components/Card';

interface StateBarData {
  state: string;
  count: number;
}

interface StateBarProps {
  data: StateBarData[];
  title?: string;
}

export default function StateBar({
  data,
  title = 'State-wise School Distribution',
}: StateBarProps) {
  if (data.length === 0) {
    return (
      <Card title={title}>
        <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
          No state distribution data available.
        </p>
      </Card>
    );
  }

  const sorted = [...data].sort((a, b) => b.count - a.count);

  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={Math.max(200, sorted.length * 40)}>
        <BarChart
          data={sorted}
          layout="vertical"
          margin={{ top: 5, right: 40, bottom: 5, left: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 13, fontStyle: 'normal', fill: '#5B6472' }}
          />
          <YAxis
            type="category"
            dataKey="state"
            width={120}
            tick={{ fontSize: 13, fontStyle: 'normal', fill: '#5B6472' }}
          />
          <Tooltip
            formatter={(value: number) => [value, 'Schools']}
            contentStyle={{ fontStyle: 'normal' }}
          />
          <Bar dataKey="count" fill="#073393" radius={[0, 4, 4, 0]} maxBarSize={28}>
            <LabelList
              dataKey="count"
              position="right"
              style={{ fontSize: 12, fontWeight: 600, fill: '#073393', fontStyle: 'normal' }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
