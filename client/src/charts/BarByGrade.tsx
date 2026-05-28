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

interface BarByGradeData {
  grade: number | string;
  score: number;
  label?: string;
}

interface BarByGradeProps {
  data: BarByGradeData[];
  title: string;
}

export default function BarByGrade({ data, title }: BarByGradeProps) {
  if (data.length === 0) {
    return (
      <Card title={title}>
        <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
          No quiz data available for this selection.
        </p>
      </Card>
    );
  }

  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
          <XAxis
            dataKey="grade"
            tick={{ fontSize: 13, fontStyle: 'normal', fill: '#5B6472' }}
            tickFormatter={(val: string | number) => `Grade ${val}`}
          />
          <YAxis
            domain={[0, 30]}
            tick={{ fontSize: 13, fontStyle: 'normal', fill: '#5B6472' }}
          />
          <Tooltip
            formatter={(value: number) => [value.toFixed(2), 'Avg Score']}
            labelFormatter={(val: string | number) => `Grade ${val}`}
            contentStyle={{ fontStyle: 'normal' }}
          />
          <Bar dataKey="score" fill="#073393" radius={[4, 4, 0, 0]} maxBarSize={48}>
            <LabelList
              dataKey="score"
              position="top"
              formatter={(val: number) => val.toFixed(1)}
              style={{ fontSize: 12, fontWeight: 600, fill: '#073393', fontStyle: 'normal' }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
