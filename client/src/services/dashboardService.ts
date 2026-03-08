import api from './api';
import { Dashboard, Widget } from '../types';

export async function listDashboards(): Promise<Dashboard[]> {
  const res = await api.get('/dashboards');
  return res.data.dashboards;
}

export async function getDashboard(id: string): Promise<Dashboard> {
  const res = await api.get(`/dashboards/${id}`);
  return res.data.dashboard;
}

export async function createDashboard(name: string, isDefault = false): Promise<Dashboard> {
  const res = await api.post('/dashboards', { name, isDefault });
  return res.data.dashboard;
}

export async function updateDashboard(
  id: string,
  data: Partial<{ name: string; widgets: Widget[]; isDefault: boolean }>
): Promise<Dashboard> {
  const res = await api.put(`/dashboards/${id}`, data);
  return res.data.dashboard;
}

export async function deleteDashboard(id: string): Promise<void> {
  await api.delete(`/dashboards/${id}`);
}
