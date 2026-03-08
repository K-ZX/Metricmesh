import { QueryResult } from '../../types';

interface Props {
  data: QueryResult[];
  isLoading?: boolean;
  aggregation?: string;
}

export default function MetricCard({ data, isLoading, aggregation = 'count' }: Props) {
  if (isLoading) return <div className="flex items-center justify-center h-full text-slate-400">Loading...</div>;

  const total = data.reduce((sum, d) => sum + d.value, 0);
  const count = data.reduce((sum, d) => sum + d.count, 0);

  const displayValue =
    aggregation === 'avg' && data.length > 0
      ? (total / data.length).toFixed(2)
      : total.toLocaleString();

  return (
    <div className="flex flex-col items-center justify-center h-full gap-1">
      <span className="text-4xl font-bold text-slate-900">{displayValue}</span>
      <span className="text-sm text-slate-500">{count.toLocaleString()} events</span>
    </div>
  );
}
