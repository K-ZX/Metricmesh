import { useState, useEffect } from 'react';
import { Organization } from '../../types';
import { getOrgSettings, updateOrgSettings } from '../../services/orgService';
import { usePermissions } from '../../hooks/usePermissions';

export default function OrgSettings() {
  const [org, setOrg] = useState<Organization | null>(null);
  const [name, setName] = useState('');
  const [retentionDays, setRetentionDays] = useState(90);
  const [maxEvents, setMaxEvents] = useState(100000);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const { isOwner } = usePermissions();

  useEffect(() => {
    getOrgSettings().then((o) => {
      setOrg(o);
      setName(o.name);
      setRetentionDays(o.settings.retentionDays);
      setMaxEvents(o.settings.maxEventsPerDay);
    });
  }, []);

  async function handleSave() {
    setIsSaving(true);
    try {
      const updated = await updateOrgSettings({
        name,
        settings: { retentionDays, maxEventsPerDay: maxEvents },
      });
      setOrg(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setIsSaving(false);
    }
  }

  if (!org) return <div className="text-slate-400">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-lg">
      <h2 className="text-lg font-semibold">Organization Settings</h2>

      <div className="card p-5 space-y-4">
        <div>
          <label className="label">Organization Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} disabled={!isOwner} />
        </div>
        <div>
          <label className="label">Plan</label>
          <div className="flex items-center gap-2">
            <span className="badge bg-primary-100 text-primary-700 capitalize">{org.plan}</span>
          </div>
        </div>
        <div>
          <label className="label">Data Retention (days)</label>
          <input
            type="number"
            className="input"
            value={retentionDays}
            onChange={(e) => setRetentionDays(Number(e.target.value))}
            min={1}
            max={365}
            disabled={!isOwner}
          />
        </div>
        <div>
          <label className="label">Max Events Per Day</label>
          <input
            type="number"
            className="input"
            value={maxEvents}
            onChange={(e) => setMaxEvents(Number(e.target.value))}
            min={1000}
            disabled={!isOwner}
          />
        </div>

        {isOwner && (
          <div className="flex items-center gap-3 pt-2">
            <button className="btn-primary" onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
            {saved && <span className="text-sm text-green-600">Saved!</span>}
          </div>
        )}
      </div>

      <div className="card p-5 space-y-3">
        <h3 className="font-medium">Organization Info</h3>
        <div className="text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500">Slug</span>
            <code className="font-mono text-slate-700">{org.slug}</code>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">ID</span>
            <code className="font-mono text-slate-700 text-xs">{org._id}</code>
          </div>
        </div>
      </div>
    </div>
  );
}
