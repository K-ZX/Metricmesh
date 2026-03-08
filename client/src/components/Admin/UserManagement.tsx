import { useState, useEffect } from 'react';
import { User, UserRole } from '../../types';
import { listMembers, inviteMember, changeMemberRole, removeMember } from '../../services/orgService';
import { usePermissions } from '../../hooks/usePermissions';
import { useAuthStore } from '../../store/authStore';

const ROLES: UserRole[] = ['viewer', 'editor', 'admin', 'owner'];

const ROLE_COLORS: Record<UserRole, string> = {
  owner: 'bg-purple-100 text-purple-700',
  admin: 'bg-blue-100 text-blue-700',
  editor: 'bg-green-100 text-green-700',
  viewer: 'bg-slate-100 text-slate-600',
};

export default function UserManagement() {
  const [members, setMembers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [invite, setInvite] = useState({ email: '', name: '', role: 'viewer' as UserRole });
  const [inviteResult, setInviteResult] = useState<{ tempPassword: string } | null>(null);
  const { isOwner } = usePermissions();
  const currentUser = useAuthStore((s) => s.user);

  useEffect(() => {
    listMembers().then(setMembers).finally(() => setIsLoading(false));
  }, []);

  async function handleInvite() {
    if (!invite.email || !invite.name) return;
    const result = await inviteMember(invite.email, invite.name, invite.role);
    setMembers((m) => [...m, result.user]);
    setInviteResult({ tempPassword: result.tempPassword });
    setInvite({ email: '', name: '', role: 'viewer' });
  }

  async function handleRoleChange(userId: string, role: UserRole) {
    const updated = await changeMemberRole(userId, role);
    setMembers((m) => m.map((u) => (u._id === userId ? updated : u)));
  }

  async function handleRemove(userId: string) {
    if (!confirm('Remove this member?')) return;
    await removeMember(userId);
    setMembers((m) => m.filter((u) => u._id !== userId));
  }

  if (isLoading) return <div className="text-slate-400">Loading members...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Team Members ({members.length})</h2>
        <button className="btn-primary" onClick={() => setShowInvite(true)}>Invite Member</button>
      </div>

      {showInvite && (
        <div className="card p-5 space-y-4">
          <h3 className="font-medium">Invite New Member</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Name</label>
              <input className="input" value={invite.name} onChange={(e) => setInvite((i) => ({ ...i, name: e.target.value }))} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={invite.email} onChange={(e) => setInvite((i) => ({ ...i, email: e.target.value }))} />
            </div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={invite.role} onChange={(e) => setInvite((i) => ({ ...i, role: e.target.value as UserRole }))}>
                {ROLES.filter((r) => r !== 'owner').map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          {inviteResult && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg font-mono">
              Temp password: {inviteResult.tempPassword}
            </div>
          )}
          <div className="flex gap-2">
            <button className="btn-primary" onClick={handleInvite}>Send Invite</button>
            <button className="btn-secondary" onClick={() => { setShowInvite(false); setInviteResult(null); }}>Cancel</button>
          </div>
        </div>
      )}

      <div className="card divide-y divide-surface-200">
        {members.map((member) => (
          <div key={member._id} className="flex items-center gap-4 px-5 py-4">
            <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm shrink-0">
              {member.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-900 truncate">{member.name}</p>
              <p className="text-sm text-slate-500 truncate">{member.email}</p>
            </div>
            <span className={`badge ${ROLE_COLORS[member.role]} capitalize`}>{member.role}</span>
            {isOwner && member._id !== currentUser?._id && (
              <div className="flex items-center gap-2">
                <select
                  className="input py-1 text-xs"
                  value={member.role}
                  onChange={(e) => handleRoleChange(member._id, e.target.value as UserRole)}
                >
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <button className="btn-danger py-1 text-xs" onClick={() => handleRemove(member._id)}>Remove</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
