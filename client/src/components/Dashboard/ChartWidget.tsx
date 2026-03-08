import { useState } from 'react';
import { Widget } from '../../types';
import { useAnalytics } from '../../hooks/useAnalytics';
import LineChartWidget from '../Charts/LineChartWidget';
import BarChartWidget from '../Charts/BarChartWidget';
import PieChartWidget from '../Charts/PieChartWidget';
import HeatmapWidget from '../Charts/HeatmapWidget';
import MetricCard from './MetricCard';
import { DateRange } from '../../types';

interface Props {
  widget: Widget;
  dateRange: DateRange;
  onEdit?: () => void;
  onDelete?: () => void;
  canEdit?: boolean;
}

export default function ChartWidget({ widget, dateRange, onEdit, onDelete, canEdit }: Props) {
  const { data, isLoading, error } = useAnalytics({
    eventType: widget.query.eventType,
    aggregation: widget.query.aggregation,
    field: widget.query.field,
    groupBy: widget.query.groupBy,
    interval: widget.query.interval,
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });

  function renderChart() {
    if (error) return <div className="flex items-center justify-center h-full text-red-500 text-sm">{error}</div>;
    switch (widget.type) {
      case 'line_chart': return <LineChartWidget data={data} isLoading={isLoading} />;
      case 'bar_chart': return <BarChartWidget data={data} isLoading={isLoading} />;
      case 'pie_chart': return <PieChartWidget data={data} isLoading={isLoading} />;
      case 'heatmap': return <HeatmapWidget data={data} isLoading={isLoading} />;
      case 'metric_card': return <MetricCard data={data} isLoading={isLoading} aggregation={widget.query.aggregation} />;
    }
  }

  return (
    <div className="card flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-surface-200">
        <h3 className="text-sm font-semibold text-slate-800 truncate">{widget.title}</h3>
        {canEdit && (
          <div className="flex items-center gap-1 ml-2 shrink-0">
            {onEdit && (
              <button onClick={onEdit} className="text-slate-400 hover:text-slate-600 text-xs px-1.5 py-0.5 rounded">
                Edit
              </button>
            )}
            {onDelete && (
              <button onClick={onDelete} className="text-red-400 hover:text-red-600 text-xs px-1.5 py-0.5 rounded">
                ✕
              </button>
            )}
          </div>
        )}
      </div>
      <div className="flex-1 p-2 min-h-0">{renderChart()}</div>
    </div>
  );
}
