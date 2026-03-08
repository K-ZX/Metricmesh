import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { QueryResult } from '../../types';
import { format } from 'date-fns';

interface Props {
  data: QueryResult[];
  isLoading?: boolean;
}

export default function LineChartWidget({ data, isLoading }: Props) {
  if (isLoading) return <div className="flex items-center justify-center h-full text-slate-400">Loading...</div>;
  if (!data.length) return <div className="flex items-center justify-center h-full text-slate-400">No data</div>;

  const chartData = data.map((d) => ({
    time: d.time ? format(new Date(d.time), 'MMM d') : d.group || '',
    value: d.value,
    count: d.count,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} />
        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
