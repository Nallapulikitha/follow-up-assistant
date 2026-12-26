import type { FollowUp, FollowUpInput } from './types';
const base = '/api';
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try { response = await fetch(`${base}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options?.headers }, cache: 'no-store' }); }
  catch { throw new Error('Cannot reach the Nudge API. Check that the backend is running.'); }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || `Request failed (${response.status}).`);
  }
  return response.status === 204 ? undefined as T : response.json() as Promise<T>;
}
export const api = {
  list: () => request<FollowUp[]>('/follow-ups'),
  get: (id: number) => request<FollowUp>(`/follow-ups/${id}`),
  create: (data: FollowUpInput) => request<FollowUp>('/follow-ups', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: FollowUpInput) => request<FollowUp>(`/follow-ups/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  status: (id: number, status: FollowUpInput['status']) => request<FollowUp>(`/follow-ups/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  remove: (id: number) => request<void>(`/follow-ups/${id}`, { method: 'DELETE' })
};
