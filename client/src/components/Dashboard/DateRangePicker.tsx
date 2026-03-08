import { format } from 'date-fns';
import { DateRangeState, PresetKey } from '../../hooks/useDateRange';

const PRESETS: { key: PresetKey; label: string }[] = [
  { key: '24h', label: '24h' },
  { key: '7d', label: '7d' },
  { key: '30d', label: '30d' },
  { key: '90d', label: '90d' },
];

interface Props {
  dateRange: DateRangeState;
}

export default function DateRangePicker({ dateRange }: Props) {
  const { range, preset, setPreset, setCustomRange } = dateRange;

  return (
    <div className="flex items-center gap-2">
      <div className="flex rounded-lg border border-surface-200 overflow-hidden">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPreset(p.key)}
            className={`px-3 py-1.5 text-sm font-medium transition-colors ${
              preset === p.key
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-surface-100'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 text-sm text-slate-500">
        <input
          type="date"
          className="input py-1 text-xs"
          value={format(range.startDate, 'yyyy-MM-dd')}
          onChange={(e) =>
            setCustomRange({ ...range, startDate: new Date(e.target.value) })
          }
        />
        <span>–</span>
        <input
          type="date"
          className="input py-1 text-xs"
          value={format(range.endDate, 'yyyy-MM-dd')}
          onChange={(e) =>
            setCustomRange({ ...range, endDate: new Date(e.target.value) })
          }
        />
      </div>
    </div>
  );
}
