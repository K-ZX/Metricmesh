import { useState } from 'react';
import { Widget, DateRange } from '../../types';
import ChartWidget from './ChartWidget';
import WidgetEditor from './WidgetEditor';
import { usePermissions } from '../../hooks/usePermissions';

interface Props {
  widgets: Widget[];
  dateRange: DateRange;
  onWidgetsChange: (widgets: Widget[]) => void;
}

const COL = 12;
const ROW_HEIGHT = 80; // px per grid row unit

export default function DashboardGrid({ widgets, dateRange, onWidgetsChange }: Props) {
  const [editingWidget, setEditingWidget] = useState<Widget | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const { canEdit } = usePermissions();

  function handleSaveWidget(widget: Widget) {
    const exists = widgets.find((w) => w.id === widget.id);
    if (exists) {
      onWidgetsChange(widgets.map((w) => (w.id === widget.id ? widget : w)));
    } else {
      onWidgetsChange([...widgets, widget]);
    }
    setEditingWidget(null);
    setIsAdding(false);
  }

  function handleDeleteWidget(id: string) {
    onWidgetsChange(widgets.filter((w) => w.id !== id));
  }

  return (
    <div className="relative">
      {/* Grid */}
      <div className="relative" style={{ minHeight: '400px' }}>
        {widgets.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <span className="text-4xl mb-3">▦</span>
            <p className="text-lg font-medium">No widgets yet</p>
            {canEdit && <p className="text-sm mt-1">Add a widget to get started</p>}
          </div>
        )}

        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${COL}, 1fr)` }}>
          {widgets.map((widget) => (
            <div
              key={widget.id}
              style={{
                gridColumn: `span ${Math.min(widget.position.w, COL)}`,
                height: `${widget.position.h * ROW_HEIGHT}px`,
              }}
            >
              <ChartWidget
                widget={widget}
                dateRange={dateRange}
                canEdit={canEdit}
                onEdit={() => setEditingWidget(widget)}
                onDelete={() => handleDeleteWidget(widget.id)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Add widget button */}
      {canEdit && (
        <div className="mt-4">
          <button className="btn-secondary" onClick={() => setIsAdding(true)}>
            + Add Widget
          </button>
        </div>
      )}

      {/* Widget editor modal */}
      {(editingWidget || isAdding) && (
        <WidgetEditor
          initial={editingWidget ?? undefined}
          onSave={handleSaveWidget}
          onCancel={() => { setEditingWidget(null); setIsAdding(false); }}
        />
      )}
    </div>
  );
}
