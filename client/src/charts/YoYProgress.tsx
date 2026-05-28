import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import Card from '@/components/Card';

interface YoYProgressData {
  category: string;
  year1Value: number;
  year2Value: number;
  year1Label: string;
  year2Label: string;
}

interface YoYProgressProps {
  data: YoYProgressData[];
  title?: string;
}

export default function YoYProgress({
  data,
  title = 'Year-on-Year Progress',
}: YoYProgressProps) {
  if (data.length === 0) {
    return (
      <Card title={title}>
        <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
          No comparison data available.
        </p>
      </Card>
    );
  }

  const year1Label = data[0]?.year1Label ?? 'Year 1';
  const year2Label = data[0]?.year2Label ?? 'Year 2';

  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
          <XAxis
            dataKey="category"
            tick={{ fontSize: 12, fontStyle: 'normal', fill: '#5B6472' }}
            interval={0}
            angle={-30}
            textAnchor="end"
            height={70}
          />
          <YAxis tick={{ fontSize: 13, fontStyle: 'normal', fill: '#5B6472' }} />
          <Tooltip contentStyle={{ fontStyle: 'normal' }} />
          <Legend
            formatter={(value: string) => (
              <span style={{ fontStyle: 'normal', color: '#1A1A2E' }}>{value}</span>
            )}
          />
          <Bar
            dataKey="year1Value"
            name={year1Label}
            fill="#073393"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
          <Bar
            dataKey="year2Value"
            name={year2Label}
            fill="#00D8B9"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
