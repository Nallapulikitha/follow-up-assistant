"use client";
import { useState } from 'react';
import { categories, categoryLabels, priorities, localDate, type FollowUpInput } from '../lib/types';

export function FollowUpForm({ initial, onSave, onCancel, busy }: {
  initial?: FollowUpInput; onSave: (value: FollowUpInput) => Promise<void>; onCancel: () => void; busy: boolean;
}) {
  const [value, setValue] = useState<FollowUpInput>(initial ?? {
    title: '', description: '', category: 'JOB_APPLICATION', contact: '', dueDate: localDate(), priority: 'MEDIUM', status: 'PENDING'
  });
  const [error, setError] = useState('');
  function change<K extends keyof FollowUpInput>(key: K, next: FollowUpInput[K]) { setValue(v => ({ ...v, [key]: next })); }
  return <form className="follow-form" onSubmit={async e => {
    e.preventDefault(); setError('');
    if (!value.title.trim() || !value.contact.trim()) { setError('Title and contact are required.'); return; }
    try { await onSave({ ...value, title: value.title.trim(), contact: value.contact.trim(), description: value.description.trim() }); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not save follow-up.'); }
  }}>
    <label>Title<input required maxLength={160} value={value.title} onChange={e => change('title', e.target.value)} placeholder="e.g. Follow up after interview" autoFocus /></label>
    <label>Contact or company<input required maxLength={160} value={value.contact} onChange={e => change('contact', e.target.value)} placeholder="e.g. Acme Studio" /></label>
    <div className="form-grid">
      <label>Category<select value={value.category} onChange={e => change('category', e.target.value as FollowUpInput['category'])}>{categories.map(c => <option key={c} value={c}>{categoryLabels[c]}</option>)}</select></label>
      <label>Priority<select value={value.priority} onChange={e => change('priority', e.target.value as FollowUpInput['priority'])}>{priorities.map(p => <option key={p} value={p}>{p[0] + p.slice(1).toLowerCase()}</option>)}</select></label>
      <label>Due date<input type="date" required value={value.dueDate} onChange={e => change('dueDate', e.target.value)} /></label>
      <label>Status<select value={value.status} onChange={e => change('status', e.target.value as FollowUpInput['status'])}><option value="PENDING">Pending</option><option value="COMPLETED">Completed</option></select></label>
    </div>
    <label>Description<textarea maxLength={2000} rows={3} value={value.description} onChange={e => change('description', e.target.value)} placeholder="Add notes or context (optional)" /></label>
    {error && <p className="error-text" role="alert">{error}</p>}
    <div className="form-actions"><button type="button" className="button secondary" onClick={onCancel} disabled={busy}>Cancel</button><button className="button primary" disabled={busy}>{busy ? 'Saving…' : initial ? 'Save changes' : 'Create follow-up'}</button></div>
  </form>;
}
