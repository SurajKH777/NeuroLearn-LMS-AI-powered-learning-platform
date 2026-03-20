import { apiFetch } from './api';
import type { User } from '../lib/types';

export async function register(payload: { name: string; email: string; password: string }) {
  return apiFetch<{ token: string; user: User }>('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ action: 'register', ...payload }),
  });
}

export async function login(payload: { email: string; password: string }) {
  return apiFetch<{ token: string; user: User }>('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ action: 'login', ...payload }),
  });
}

export async function me() {
  return apiFetch<{ user: User }>('/api/auth');
}
