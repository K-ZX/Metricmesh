import api from './api';
import { User, ApiKey, Organization } from '../types';

export async function listMembers(): Promise<User[]> {
  const res = await api.get('/org/members');
  return res.data.members;
}

export async function inviteMember(email: string, name: string, role: string): Promise<{ user: User; tempPassword: string }> {
  const res = await api.post('/org/members', { email, name, role });
  return res.data;
}

export async function changeMemberRole(id: string, role: string): Promise<User> {
  const res = await api.patch(`/org/members/${id}/role`, { role });
  return res.data.member;
}

export async function removeMember(id: string): Promise<void> {
  await api.delete(`/org/members/${id}`);
}

export async function listApiKeys(): Promise<ApiKey[]> {
  const res = await api.get('/org/api-keys');
  return res.data.apiKeys;
}

export async function createApiKey(
  name: string,
  permissions: ('ingest' | 'read')[]
): Promise<{ rawKey: string; apiKey: ApiKey }> {
  const res = await api.post('/org/api-keys', { name, permissions });
  return res.data;
}

export async function revokeApiKey(id: string): Promise<void> {
  await api.delete(`/org/api-keys/${id}`);
}

export async function getOrgSettings(): Promise<Organization> {
  const res = await api.get('/org/settings');
  return res.data.org;
}

export async function updateOrgSettings(data: Partial<Organization>): Promise<Organization> {
  const res = await api.put('/org/settings', data);
  return res.data.org;
}
