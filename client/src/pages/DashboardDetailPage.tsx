import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import TopBar from '../components/Layout/TopBar';
import DashboardGrid from '../components/Dashboard/DashboardGrid';
import DateRangePicker from '../components/Dashboard/DateRangePicker';
import { Dashboard, Widget } from '../types';
import { getDashboard, updateDashboard } from '../services/dashboardService';
import { useDateRange } from '../hooks/useDateRange';
import { usePermissions } from '../hooks/usePermissions';

export default function DashboardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const dateRange = useDateRange('7d');
  const { canEdit } = usePermissions();

  useEffect(() => {
    if (!id) return;
    getDashboard(id)
      .then(setDashboard)
      .catch(() => navigate('/dashboards'))
      .finally(() => setIsLoading(false));
  }, [id, navigate]);

  async function handleWidgetsChange(widgets: Widget[]) {
    if (!dashboard) return;
    setIsSaving(true);
    try {
      const updated = await updateDashboard(dashboard._id, { widgets });
      setDashboard(updated);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col flex-1">
        <TopBar title="Loading..." />
        <div className="p-6 text-slate-400">Loading dashboard...</div>
      </div>
    );
  }

  if (!dashboard) return null;

  return (
    <div className="flex flex-col flex-1">
      <TopBar
        title={dashboard.name}
        actions={
          <div className="flex items-center gap-3">
            {isSaving && <span className="text-xs text-slate-400">Saving...</span>}
            <DateRangePicker dateRange={dateRange} />
          </div>
        }
      />
      <div className="p-6 flex-1">
        <DashboardGrid
          widgets={dashboard.widgets}
          dateRange={dateRange.range}
          onWidgetsChange={canEdit ? handleWidgetsChange : () => {}}
        />
      </div>
    </div>
  );
}
