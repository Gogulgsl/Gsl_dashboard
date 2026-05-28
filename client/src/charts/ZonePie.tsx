import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import Card from '@/components/Card';

interface ZonePieData {
  name: string;
  value: number;
}

interface ZonePieProps {
  data: ZonePieData[];
  title?: string;
}

const COLORS = ['#073393', '#00D8B9', '#FFAD40'];

export default function ZonePie({ data, title = 'Zone Distribution' }: ZonePieProps) {
  if (data.length === 0) {
    return (
      <Card title={title}>
        <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
          No zone data available.
        </p>
      </Card>
    );
  }

  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            outerRadius={100}
            dataKey="value"
            label={({ name, value }: { name: string; value: number }) => `${name}: ${value}`}
            labelLine={true}
            style={{ fontStyle: 'normal' }}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number, name: string) => [value, name]}
            contentStyle={{ fontStyle: 'normal' }}
          />
          <Legend
            formatter={(value: string) => (
              <span style={{ fontStyle: 'normal', color: '#1A1A2E' }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}
