import { useState, useEffect } from 'react';
import { ApiKey } from '../../types';
import { listApiKeys, createApiKey, revokeApiKey } from '../../services/orgService';
import { format } from 'date-fns';

export default function ApiKeyManager() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newKey, setNewKey] = useState({ name: '', permissions: ['ingest'] as ('ingest' | 'read')[] });
  const [createdRaw, setCreatedRaw] = useState<string | null>(null);

  useEffect(() => {
    listApiKeys().then(setApiKeys).finally(() => setIsLoading(false));
  }, []);

  async function handleCreate() {
    if (!newKey.name) return;
    const { rawKey, apiKey } = await createApiKey(newKey.name, newKey.permissions);
    setApiKeys((k) => [apiKey, ...k]);
    setCreatedRaw(rawKey);
    setNewKey({ name: '', permissions: ['ingest'] });
  }

  async function handleRevoke(id: string) {
    if (!confirm('Revoke this API key?')) return;
    await revokeApiKey(id);
    setApiKeys((k) => k.filter((key) => key._id !== id));
  }

  function togglePermission(p: 'ingest' | 'read') {
    setNewKey((k) => ({
      ...k,
      permissions: k.permissions.includes(p)
        ? k.permissions.filter((x) => x !== p)
        : [...k.permissions, p],
    }));
  }

  if (isLoading) return <div className="text-slate-400">Loading API keys...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">API Keys ({apiKeys.length})</h2>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>Create Key</button>
      </div>

      {showCreate && (
        <div className="card p-5 space-y-4">
          <h3 className="font-medium">New API Key</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Key Name</label>
              <input className="input" value={newKey.name} onChange={(e) => setNewKey((k) => ({ ...k, name: e.target.value }))} placeholder="e.g. Production Ingest" />
            </div>
            <div>
              <label className="label">Permissions</label>
              <div className="flex gap-4 mt-2">
                {(['ingest', 'read'] as const).map((p) => (
                  <label key={p} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newKey.permissions.includes(p)}
                      onChange={() => togglePermission(p)}
                    />
                    <span className="capitalize">{p}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {createdRaw && (
            <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
              <p className="text-xs text-amber-700 font-medium mb-1">Copy this key — it won't be shown again:</p>
              <code className="text-sm font-mono text-amber-900 break-all">{createdRaw}</code>
            </div>
          )}

          <div className="flex gap-2">
            <button className="btn-primary" onClick={handleCreate} disabled={!newKey.name}>Create</button>
            <button className="btn-secondary" onClick={() => { setShowCreate(false); setCreatedRaw(null); }}>Close</button>
          </div>
        </div>
      )}

      {apiKeys.length === 0 ? (
        <div className="text-slate-400 text-sm">No API keys yet</div>
      ) : (
        <div className="card divide-y divide-surface-200">
          {apiKeys.map((key) => (
            <div key={key._id} className="flex items-center gap-4 px-5 py-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-slate-900">{key.name}</p>
                  <code className="text-xs bg-surface-100 px-2 py-0.5 rounded font-mono text-slate-500">{key.prefix}…</code>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  {key.permissions.map((p) => (
                    <span key={p} className="badge bg-blue-50 text-blue-600 capitalize">{p}</span>
                  ))}
                  <span className="text-xs text-slate-400">
                    Created {format(new Date(key.createdAt), 'MMM d, yyyy')}
                  </span>
                  {key.lastUsedAt && (
                    <span className="text-xs text-slate-400">
                      · Last used {format(new Date(key.lastUsedAt), 'MMM d')}
                    </span>
                  )}
                </div>
              </div>
              <button className="btn-danger py-1.5 text-xs" onClick={() => handleRevoke(key._id)}>Revoke</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
