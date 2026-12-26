"use client";
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, ListTodo, CalendarDays, CheckCircle2, Clock3, AlertCircle, Layers3, Bell, Plus, Search, SlidersHorizontal, BriefcaseBusiness, MessagesSquare, UsersRound, UserRound, Tag, MoreHorizontal, Pencil, Trash2, Check, X, ChevronDown, Menu, CalendarClock, ArrowUpRight, Inbox } from 'lucide-react';
import { api } from '../lib/api';
import { categoryLabels, categories, priorities, timing, formatDate, localDate, type FollowUp, type FollowUpInput, type Category, type Timing } from '../lib/types';
import { FollowUpForm } from './FollowUpForm';

type View = 'dashboard' | 'all' | 'today' | 'upcoming' | 'completed' | 'overdue';
const nav = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'all', label: 'All follow-ups', icon: ListTodo },
  { id: 'today', label: 'Due today', icon: CalendarDays },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarClock },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 }
] as const;
const categoryIcons = { JOB_APPLICATION: BriefcaseBusiness, INTERVIEW: MessagesSquare, MEETING: UsersRound, PERSONAL: UserRound, OTHER: Tag };
const timingLabels: Record<Timing, string> = { overdue: 'Overdue', today: 'Due today', upcoming: 'Upcoming', completed: 'Completed' };

export default function Dashboard() {
  const [items, setItems] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState<View>('dashboard');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [priority, setPriority] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [sort, setSort] = useState('due');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [detail, setDetail] = useState<number | null>(null);
  const [menu, setMenu] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('unsupported');
  const [mobileNav, setMobileNav] = useState(false);
  const [today, setToday] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try { const data = await api.list(); setItems(data); setError(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load follow-ups.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    void load();
    setToday(localDate());
    setPermission('Notification' in window ? Notification.permission : 'unsupported');
    const timer = window.setInterval(() => { setToday(localDate()); void load(); }, 60000);
    return () => window.clearInterval(timer);
  }, [load]);
  useEffect(() => {
    if (!today || permission !== 'granted') return;
    for (const item of items) {
      const state = timing(item, today);
      if (state !== 'today' && state !== 'overdue') continue;
      const key = 'nudge-reminder:' + item.id + ':' + item.dueDate;
      try {
        if (localStorage.getItem(key)) continue;
        new Notification('Nudge · ' + timingLabels[state], { body: item.title + ' · ' + item.contact });
        localStorage.setItem(key, 'sent');
      } catch { /* Some browsers do not support desktop notifications. */ }
    }
  }, [items, today, permission]);
  useEffect(() => {
    if (!adding && confirm === null) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) { setAdding(false); setConfirm(null); } };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [adding, confirm, busy]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 3500); return () => window.clearTimeout(timer); }, [notice]);

  const counts = useMemo(() => {
    const result = { total: items.length, pending: 0, completed: 0, overdue: 0, today: 0, upcoming: 0 };
    if (!today) return result;
    for (const item of items) {
      const state = timing(item, today); result[state]++;
      if (item.status === 'PENDING') result.pending++;
    }
    return result;
  }, [items, today]);
  const reminders = useMemo(() => today ? items.filter(i => ['overdue', 'today', 'upcoming'].includes(timing(i, today))).sort((a, b) => a.dueDate.localeCompare(b.dueDate)) : [], [items, today]);
  const filtered = useMemo(() => {
    if (!today) return [];
    const q = query.trim().toLowerCase();
    return items.filter(i => {
      const state = timing(i, today);
      return (view === 'dashboard' || view === 'all' || state === view)
        && (!q || (i.title + ' ' + i.contact).toLowerCase().includes(q))
        && (category === 'ALL' || i.category === category)
        && (priority === 'ALL' || i.priority === priority)
        && (status === 'ALL' || i.status === status);
    }).sort((a, b) => sort === 'created' ? b.createdAt.localeCompare(a.createdAt) || b.id - a.id : a.dueDate.localeCompare(b.dueDate) || b.id - a.id);
  }, [items, today, view, query, category, priority, status, sort]);
  function navigate(next: View) {
    setView(next); setQuery(''); setCategory('ALL'); setPriority('ALL'); setStatus('ALL'); setMobileNav(false); setNotifications(false); setMenu(null); setEditing(null); setDetail(null);
  }
  async function save(data: FollowUpInput, id?: number) {
    setBusy(true);
    try {
      const result = id === undefined ? await api.create(data) : await api.update(id, data);
      setItems(old => id === undefined ? [result, ...old] : old.map(i => i.id === id ? result : i));
      setAdding(false); setEditing(null); setError(''); setNotice(id === undefined ? 'Follow-up created.' : 'Changes saved.');
      if (id === undefined) navigate('dashboard');
    } finally { setBusy(false); }
  }
  async function toggle(item: FollowUp) {
    setBusy(true); setMenu(null);
    try {
      const result = await api.status(item.id, item.status === 'PENDING' ? 'COMPLETED' : 'PENDING');
      setItems(old => old.map(i => i.id === item.id ? result : i)); setNotice(result.status === 'COMPLETED' ? 'Marked as completed.' : 'Marked as pending.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not update status.'); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (confirm === null) return;
    setBusy(true);
    try { await api.remove(confirm); setItems(old => old.filter(i => i.id !== confirm)); setConfirm(null); setNotice('Follow-up deleted.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete follow-up.'); setConfirm(null); }
    finally { setBusy(false); }
  }
  async function enableNotifications() {
    if (!('Notification' in window)) return;
    try { setPermission(await Notification.requestPermission()); } catch { setNotice('Browser notifications are unavailable.'); }
  }
  const heading = view === 'dashboard' ? 'Follow-up dashboard' : view === 'all' ? 'All follow-ups' : view === 'today' ? 'Due today' : view === 'upcoming' ? 'Upcoming follow-ups' : view === 'overdue' ? 'Overdue follow-ups' : 'Completed follow-ups';
  const summaries = [
    { label: 'Total follow-ups', value: counts.total, icon: Layers3, color: 'violet', target: 'all' as View },
    { label: 'Pending', value: counts.pending, icon: Clock3, color: 'blue', target: 'all' as View },
    { label: 'Due today', value: counts.today, icon: CalendarDays, color: 'amber', target: 'today' as View },
    { label: 'Overdue', value: counts.overdue, icon: AlertCircle, color: 'rose', target: 'overdue' as View }
  ];
  return <div className="app-shell">
    {mobileNav && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
    <aside className={'sidebar' + (mobileNav ? ' open' : '')}>
      <div className="brand"><span className="brand-mark"><Bell size={23} strokeWidth={2.5} /></span><span>Nudge</span></div>
      <div className="side-label">WORKSPACE</div>
      <nav aria-label="Workspace navigation">{nav.map(({ id, label, icon: Icon }) => <button key={id} className={'nav-item ' + (view === id ? 'active' : '')} onClick={() => navigate(id)}><Icon size={19} /><span>{label}</span>{id === 'today' && counts.today > 0 && <span className="nav-count">{counts.today}</span>}</button>)}</nav>
      <div className="side-bottom"><div className="workspace-icon"><Layers3 size={19} /></div><div><strong>Personal workspace</strong><small>Follow-up manager</small></div></div>
    </aside>
    <div className="main-column">
      <header className="topbar">
        <button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={21} /></button>
        <div className="breadcrumb"><span>Workspace</span><span className="crumb-divider">/</span><strong>{view === 'dashboard' ? 'Dashboard' : heading}</strong></div>
        <div className="top-actions"><span className="top-date">{today && new Date(today + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          <div className="notification-wrap"><button className="icon-button bell-button" aria-label="Reminders" aria-expanded={notifications} onClick={() => setNotifications(!notifications)}><Bell size={20} />{(counts.today + counts.overdue > 0) && <i />}</button>
          {notifications && <div className="notification-panel"><div className="panel-heading"><strong>Reminders</strong><button className="icon-button" aria-label="Close reminders" onClick={() => setNotifications(false)}><X size={16} /></button></div>
            {permission === 'default' && <button className="enable-button" onClick={() => void enableNotifications()}>Enable browser notifications</button>}
            {permission === 'denied' && <p className="muted">Browser notifications are blocked in your browser settings.</p>}
            <div className="reminder-list">{reminders.length ? reminders.slice(0, 8).map(i => <button key={i.id} className="reminder-item" onClick={() => { navigate('all'); setDetail(i.id); }}><strong>{i.title}</strong><small>{timingLabels[timing(i, today)]} · {formatDate(i.dueDate)}</small></button>) : <p className="muted">No pending reminders.</p>}</div>
          </div>}</div>
        </div>
      </header>
      <main className="content">
        <div className="page-heading"><div><div className="eyebrow">WORKSPACE OVERVIEW</div><h1>{heading}</h1><p>{view === 'dashboard' ? 'Keep track of what deserves your attention.' : 'Manage and review your follow-ups in one place.'}</p></div>
          <button className="button primary add-button" onClick={() => setAdding(true)}><Plus size={19} /> New follow-up</button>
        </div>
        {view === 'dashboard' && <>
          <section className="summary-grid" aria-label="Follow-up summary">{summaries.map(({ label, value, icon: Icon, color, target }) => <button className="summary-card" key={label} onClick={() => { navigate(target); if (label === 'Pending') setStatus('PENDING'); }}>
            <div className="summary-top"><span className={'summary-icon ' + color}><Icon size={21} /></span><ArrowUpRight className="summary-arrow" size={16} /></div>
            <strong className="summary-value">{loading ? '–' : value}</strong><span className="summary-label">{label}</span>
          </button>)}</section>
          <div className="quick-stats"><span><CheckCircle2 size={16} /> <strong>{counts.completed}</strong> completed</span><span className="quick-divider" /><span><CalendarClock size={16} /> <strong>{counts.upcoming}</strong> upcoming</span></div>
        </>}
        <section className="list-section">
          <div className="section-heading"><div><h2>{view === 'dashboard' ? 'Your follow-ups' : 'Follow-up list'}</h2><p>{filtered.length} {filtered.length === 1 ? 'follow-up' : 'follow-ups'} shown</p></div></div>
          <div className="filters">
            <label className="search-box"><Search size={18} /><input aria-label="Search follow-ups" placeholder="Search title or contact..." value={query} onChange={e => setQuery(e.target.value)} /></label>
            <label className="select-box"><SlidersHorizontal size={16} /><select aria-label="Filter category" value={category} onChange={e => setCategory(e.target.value)}><option value="ALL">Category</option>{categories.map(c => <option key={c} value={c}>{categoryLabels[c]}</option>)}</select><ChevronDown size={15} /></label>
            <label className="select-box"><select aria-label="Filter priority" value={priority} onChange={e => setPriority(e.target.value)}><option value="ALL">Priority</option>{priorities.map(p => <option key={p} value={p}>{p[0] + p.slice(1).toLowerCase()}</option>)}</select><ChevronDown size={15} /></label>
            <label className="select-box"><select aria-label="Filter status" value={status} onChange={e => setStatus(e.target.value)}><option value="ALL">Status</option><option value="PENDING">Pending</option><option value="COMPLETED">Completed</option></select><ChevronDown size={15} /></label>
            <label className="select-box"><select aria-label="Sort follow-ups" value={sort} onChange={e => setSort(e.target.value)}><option value="due">Due date</option><option value="created">Newest</option></select><ChevronDown size={15} /></label>
          </div>
          {error && <div className="error-banner" role="alert">{error} <button onClick={() => { setLoading(true); void load(); }}>Retry</button></div>}
          {loading ? <div className="empty-state">Loading follow-ups…</div> : filtered.length === 0 ? <div className="empty-state"><span className="empty-icon"><Inbox size={25} /></span><strong>{items.length ? 'No matching follow-ups' : 'No follow-ups yet'}</strong><p>{items.length ? 'Try changing your filters or create a follow-up.' : 'Create your first follow-up to get started.'}</p><button className="button secondary" onClick={() => items.length ? navigate('all') : setAdding(true)}>{items.length ? 'Clear filters' : 'Create follow-up'}</button></div> :
          <div className="follow-list">{filtered.map(item => {
            const Icon = categoryIcons[item.category]; const state = timing(item, today);
            return <article key={item.id} className="follow-card">
              {editing === item.id ? <><h3>Edit follow-up</h3><FollowUpForm initial={item} busy={busy} onCancel={() => setEditing(null)} onSave={data => save(data, item.id)} /></> : <>
                <div className="card-main"><span className={'category-icon cat-' + item.category.toLowerCase()}><Icon size={21} /></span>
                  <div className="card-copy"><button className="title-button" onClick={() => setDetail(detail === item.id ? null : item.id)}>{item.title}</button><div className="card-sub"><span>{item.contact}</span><i /> <span>{categoryLabels[item.category]}</span></div></div>
                  <div className="card-menu"><button className="icon-button" aria-label={'Actions for ' + item.title} aria-expanded={menu === item.id} onClick={() => setMenu(menu === item.id ? null : item.id)}><MoreHorizontal size={21} /></button>
                    {menu === item.id && <div className="action-menu">
                      <button onClick={() => { setDetail(item.id); setMenu(null); }}> <ArrowUpRight size={16} /> View details</button>
                      <button onClick={() => { setEditing(item.id); setMenu(null); }}><Pencil size={16} /> Edit</button>
                      <button onClick={() => void toggle(item)}><Check size={16} /> {item.status === 'PENDING' ? 'Complete' : 'Reopen'}</button>
                      <button className="delete-action" onClick={() => { setConfirm(item.id); setMenu(null); }}><Trash2 size={16} /> Delete</button>
                    </div>}</div>
                </div>
                <div className="card-footer"><span className={'timing-pill ' + state}><CalendarDays size={14} /> {timingLabels[state]}</span><span className="date-text">{formatDate(item.dueDate)}</span>
                  <span className={'priority-pill ' + item.priority.toLowerCase()}><span />{item.priority[0] + item.priority.slice(1).toLowerCase()} priority</span>
                  <button className="complete-button" disabled={busy} onClick={() => void toggle(item)}>{item.status === 'COMPLETED' ? 'Reopen' : 'Mark complete'}</button>
                </div>
                {detail === item.id && <div className="detail-block"><strong>Details</strong><p>{item.description || 'No description added.'}</p><small>Created {new Date(item.createdAt).toLocaleDateString()}</small><button className="text-button" onClick={() => setEditing(item.id)}><Pencil size={14} /> Edit follow-up</button></div>}
              </>}
            </article>;
          })}</div>}
        </section>
      </main>
    </div>
    {adding && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget && !busy) setAdding(false); }}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="new-title"><div className="modal-heading"><div><h2 id="new-title">New follow-up</h2><p>Add a reminder to your workspace.</p></div><button className="icon-button" aria-label="Close" disabled={busy} onClick={() => setAdding(false)}><X size={20} /></button></div><FollowUpForm busy={busy} onCancel={() => setAdding(false)} onSave={data => save(data)} /></div></div>}
    {confirm !== null && <div className="overlay"><div className="modal small-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title"><h2 id="delete-title">Delete follow-up?</h2><p>This permanently removes the follow-up.</p><div className="form-actions"><button className="button secondary" disabled={busy} onClick={() => setConfirm(null)}>Cancel</button><button className="button danger" disabled={busy} onClick={() => void remove()}>Delete</button></div></div></div>}
    {notice && <div className="toast" role="status">{notice}</div>}
  </div>;
}
