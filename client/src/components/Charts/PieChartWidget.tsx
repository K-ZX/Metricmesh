import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { QueryResult } from '../../types';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

interface Props {
  data: QueryResult[];
  isLoading?: boolean;
}

export default function PieChartWidget({ data, isLoading }: Props) {
  if (isLoading) return <div className="flex items-center justify-center h-full text-slate-400">Loading...</div>;
  if (!data.length) return <div className="flex items-center justify-center h-full text-slate-400">No data</div>;

  const chartData = data.map((d) => ({
    name: d.group || 'Unknown',
    value: d.value,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="70%" label>
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
