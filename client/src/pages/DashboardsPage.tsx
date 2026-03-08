import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/Layout/TopBar';
import { Dashboard } from '../types';
import { listDashboards, createDashboard, deleteDashboard } from '../services/dashboardService';
import { usePermissions } from '../hooks/usePermissions';
import { format } from 'date-fns';

export default function DashboardsPage() {
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const { canEdit, canAdmin } = usePermissions();

  useEffect(() => {
    listDashboards().then(setDashboards).finally(() => setIsLoading(false));
  }, []);

  async function handleCreate() {
    if (!newName.trim()) return;
    const dash = await createDashboard(newName.trim());
    setDashboards((d) => [dash, ...d]);
    setNewName('');
    setCreating(false);
    navigate(`/dashboards/${dash._id}`);
  }

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm('Delete this dashboard?')) return;
    await deleteDashboard(id);
    setDashboards((d) => d.filter((dash) => dash._id !== id));
  }

  return (
    <div className="flex flex-col flex-1">
      <TopBar
        title="Dashboards"
        actions={
          canEdit && (
            <button className="btn-primary" onClick={() => setCreating(true)}>
              + New Dashboard
            </button>
          )
        }
      />

      <div className="p-6">
        {creating && (
          <div className="card p-4 mb-6 flex gap-3">
            <input
              autoFocus
              className="input flex-1"
              placeholder="Dashboard name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
            <button className="btn-primary" onClick={handleCreate}>Create</button>
            <button className="btn-secondary" onClick={() => setCreating(false)}>Cancel</button>
          </div>
        )}

        {isLoading ? (
          <div className="text-slate-400">Loading...</div>
        ) : dashboards.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="text-lg font-medium">No dashboards yet</p>
            {canEdit && <p className="text-sm mt-1">Create your first dashboard to get started</p>}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboards.map((dash) => (
              <div
                key={dash._id}
                className="card p-5 cursor-pointer hover:shadow-md transition-shadow group"
                onClick={() => navigate(`/dashboards/${dash._id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900 truncate">{dash.name}</h3>
                      {dash.isDefault && (
                        <span className="badge bg-primary-100 text-primary-700">Default</span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      {dash.widgets.length} widget{dash.widgets.length !== 1 ? 's' : ''}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      Updated {format(new Date(dash.updatedAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                  {canAdmin && (
                    <button
                      className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 ml-2 transition-opacity"
                      onClick={(e) => handleDelete(dash._id, e)}
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
