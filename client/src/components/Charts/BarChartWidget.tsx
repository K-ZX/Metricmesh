import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { QueryResult } from '../../types';
import { format } from 'date-fns';

interface Props {
  data: QueryResult[];
  isLoading?: boolean;
}

export default function BarChartWidget({ data, isLoading }: Props) {
  if (isLoading) return <div className="flex items-center justify-center h-full text-slate-400">Loading...</div>;
  if (!data.length) return <div className="flex items-center justify-center h-full text-slate-400">No data</div>;

  const chartData = data.map((d) => ({
    name: d.time ? format(new Date(d.time), 'MMM d') : d.group || 'Unknown',
    value: d.value,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
        <Tooltip />
        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
