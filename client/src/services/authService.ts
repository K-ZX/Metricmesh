import api from './api';
import { User } from '../types';

export async function login(email: string, password: string): Promise<{ token: string; user: User }> {
  const res = await api.post('/v1/auth/login', { email, password });
  return res.data;
}

export async function register(
  email: string,
  password: string,
  name: string,
  orgName: string
): Promise<{ token: string; user: User }> {
  const res = await api.post('/v1/auth/register', { email, password, name, orgName });
  return res.data;
}

export async function getMe(): Promise<User> {
  const res = await api.get('/v1/auth/me');
  return res.data.user;
}
