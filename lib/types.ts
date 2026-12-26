export const categories = ['JOB_APPLICATION', 'INTERVIEW', 'MEETING', 'PERSONAL', 'OTHER'] as const;
export const priorities = ['LOW', 'MEDIUM', 'HIGH'] as const;
export const statuses = ['PENDING', 'COMPLETED'] as const;
export type Category = typeof categories[number];
export type Priority = typeof priorities[number];
export type Status = typeof statuses[number];
export type FollowUpInput = { title: string; description: string; category: Category; contact: string; dueDate: string; priority: Priority; status: Status };
export type FollowUp = FollowUpInput & { id: number; createdAt: string };
export type Timing = 'overdue' | 'today' | 'upcoming' | 'completed';
export const categoryLabels: Record<Category, string> = { JOB_APPLICATION: 'Job Application', INTERVIEW: 'Interview', MEETING: 'Meeting', PERSONAL: 'Personal', OTHER: 'Other' };
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function timing(item: FollowUp, today = localDate()): Timing {
  if (item.status === 'COMPLETED') return 'completed';
  return item.dueDate < today ? 'overdue' : item.dueDate === today ? 'today' : 'upcoming';
}
export function formatDate(date: string) {
  return new Date(`${date.slice(0, 10)}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
