import { useState } from 'react';
import { Widget, WidgetType, AggregationType, Interval } from '../../types';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  initial?: Partial<Widget>;
  onSave: (widget: Widget) => void;
  onCancel: () => void;
}

const WIDGET_TYPES: { value: WidgetType; label: string }[] = [
  { value: 'line_chart', label: 'Line Chart' },
  { value: 'bar_chart', label: 'Bar Chart' },
  { value: 'pie_chart', label: 'Pie Chart' },
  { value: 'metric_card', label: 'Metric Card' },
  { value: 'heatmap', label: 'Heatmap' },
];

const AGGREGATIONS: { value: AggregationType; label: string }[] = [
  { value: 'count', label: 'Count' },
  { value: 'sum', label: 'Sum' },
  { value: 'avg', label: 'Average' },
  { value: 'min', label: 'Min' },
  { value: 'max', label: 'Max' },
];

const INTERVALS: { value: Interval; label: string }[] = [
  { value: '1h', label: 'Hourly' },
  { value: '1d', label: 'Daily' },
  { value: '1w', label: 'Weekly' },
  { value: '1M', label: 'Monthly' },
];

export default function WidgetEditor({ initial, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [type, setType] = useState<WidgetType>(initial?.type ?? 'line_chart');
  const [eventType, setEventType] = useState(initial?.query?.eventType ?? '');
  const [aggregation, setAggregation] = useState<AggregationType>(initial?.query?.aggregation ?? 'count');
  const [field, setField] = useState(initial?.query?.field ?? '');
  const [groupBy, setGroupBy] = useState(initial?.query?.groupBy ?? '');
  const [interval, setInterval] = useState<Interval>(initial?.query?.interval ?? '1d');

  function handleSave() {
    if (!title || !eventType) return;
    const widget: Widget = {
      id: initial?.id ?? uuidv4(),
      type,
      title,
      query: { eventType, aggregation, field: field || undefined, groupBy: groupBy || undefined, interval },
      position: initial?.position ?? { x: 0, y: 0, w: 6, h: 4 },
    };
    onSave(widget);
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="card w-full max-w-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold">{initial?.id ? 'Edit Widget' : 'Add Widget'}</h2>

        <div>
          <label className="label">Title</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Widget title" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Chart Type</label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value as WidgetType)}>
              {WIDGET_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Interval</label>
            <select className="input" value={interval} onChange={(e) => setInterval(e.target.value as Interval)}>
              {INTERVALS.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Event Type</label>
          <input className="input" value={eventType} onChange={(e) => setEventType(e.target.value)} placeholder="e.g. page_view" />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="label">Aggregation</label>
            <select className="input" value={aggregation} onChange={(e) => setAggregation(e.target.value as AggregationType)}>
              {AGGREGATIONS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Field (optional)</label>
            <input className="input" value={field} onChange={(e) => setField(e.target.value)} placeholder="e.g. revenue" />
          </div>
          <div>
            <label className="label">Group By (optional)</label>
            <input className="input" value={groupBy} onChange={(e) => setGroupBy(e.target.value)} placeholder="e.g. country" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={!title || !eventType}>Save Widget</button>
        </div>
      </div>
    </div>
  );
}
