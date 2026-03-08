import { QueryResult } from '../../types';

interface Props {
  data: QueryResult[];
  isLoading?: boolean;
}

function getColor(value: number, max: number): string {
  const intensity = max > 0 ? value / max : 0;
  const r = Math.round(59 + (239 - 59) * intensity);
  const g = Math.round(130 + (68 - 130) * intensity);
  const b = Math.round(246 + (68 - 246) * intensity);
  return `rgb(${r},${g},${b})`;
}

export default function HeatmapWidget({ data, isLoading }: Props) {
  if (isLoading) return <div className="flex items-center justify-center h-full text-slate-400">Loading...</div>;
  if (!data.length) return <div className="flex items-center justify-center h-full text-slate-400">No data</div>;

  const max = Math.max(...data.map((d) => d.value));

  return (
    <div className="grid gap-1 p-2 h-full overflow-auto" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(40px, 1fr))` }}>
      {data.map((d, i) => (
        <div
          key={i}
          className="rounded aspect-square flex items-center justify-center text-xs text-white font-medium cursor-default"
          style={{ backgroundColor: getColor(d.value, max) }}
          title={`${d.group ?? d.time ?? ''}: ${d.value}`}
        >
          {d.value > 0 && d.value}
        </div>
      ))}
    </div>
  );
}
