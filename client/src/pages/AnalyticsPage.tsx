import { useState, useEffect } from 'react';
import TopBar from '../components/Layout/TopBar';
import DateRangePicker from '../components/Dashboard/DateRangePicker';
import LineChartWidget from '../components/Charts/LineChartWidget';
import BarChartWidget from '../components/Charts/BarChartWidget';
import { useDateRange } from '../hooks/useDateRange';
import { useAnalytics } from '../hooks/useAnalytics';
import { getTopEvents } from '../services/analyticsService';
import { AggregationType, Interval } from '../types';

function TopEventsList({ startDate, endDate }: { startDate: Date; endDate: Date }) {
  const [topEvents, setTopEvents] = useState<{ eventType: string; count: number }[]>([]);

  useEffect(() => {
    getTopEvents(startDate, endDate).then(setTopEvents);
  }, [startDate.toISOString(), endDate.toISOString()]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-800 mb-4">Top Events</h3>
      {topEvents.length === 0 ? (
        <p className="text-slate-400 text-sm">No events in range</p>
      ) : (
        <div className="space-y-2">
          {topEvents.map((e, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span className="text-slate-700 font-mono">{e.eventType}</span>
              <span className="font-semibold text-slate-900">{e.count.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AnalyticsPage() {
  const dateRange = useDateRange('7d');
  const [eventType, setEventType] = useState('page_view');
  const [aggregation, setAggregation] = useState<AggregationType>('count');
  const [interval, setInterval] = useState<Interval>('1d');

  const lineData = useAnalytics({
    eventType,
    aggregation,
    interval,
    startDate: dateRange.range.startDate,
    endDate: dateRange.range.endDate,
  });

  return (
    <div className="flex flex-col flex-1">
      <TopBar
        title="Analytics Explorer"
        actions={<DateRangePicker dateRange={dateRange} />}
      />

      <div className="p-6 space-y-6">
        {/* Query controls */}
        <div className="card p-4 flex flex-wrap gap-4">
          <div>
            <label className="label">Event Type</label>
            <input
              className="input"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              placeholder="e.g. page_view"
            />
          </div>
          <div>
            <label className="label">Aggregation</label>
            <select className="input" value={aggregation} onChange={(e) => setAggregation(e.target.value as AggregationType)}>
              <option value="count">Count</option>
              <option value="sum">Sum</option>
              <option value="avg">Average</option>
              <option value="min">Min</option>
              <option value="max">Max</option>
            </select>
          </div>
          <div>
            <label className="label">Interval</label>
            <select className="input" value={interval} onChange={(e) => setInterval(e.target.value as Interval)}>
              <option value="1h">Hourly</option>
              <option value="1d">Daily</option>
              <option value="1w">Weekly</option>
              <option value="1M">Monthly</option>
            </select>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 card p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Events Over Time</h3>
            <div className="h-64">
              <LineChartWidget data={lineData.data} isLoading={lineData.isLoading} />
            </div>
          </div>
          <div className="col-span-1 card p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Distribution</h3>
            <div className="h-64">
              <BarChartWidget data={lineData.data} isLoading={lineData.isLoading} />
            </div>
          </div>
        </div>

        {/* Top events */}
        <TopEventsList startDate={dateRange.range.startDate} endDate={dateRange.range.endDate} />
      </div>
    </div>
  );
}
