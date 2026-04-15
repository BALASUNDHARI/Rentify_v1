import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  RefreshCw,
  Search,
  ShieldBan,
  ShieldCheck,
  Trash2,
  RotateCcw,
  Users,
  XCircle,
} from 'lucide-react'
import NotificationBell from '../components/NotificationBell'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

/* ── helpers ── */
const STATUS_BADGE = {
  pending_email:  { label: 'Pending OTP',     bg: 'rgba(99,102,241,0.13)',  border: 'rgba(99,102,241,0.25)',  text: '#a5b4fc' },
  pending_admin:  { label: 'Pending review',  bg: 'rgba(245,158,11,0.13)',  border: 'rgba(245,158,11,0.25)',  text: '#fbbf24' },
  verified:       { label: 'Approved',         bg: 'rgba(16,185,129,0.12)',  border: 'rgba(16,185,129,0.24)',  text: '#6ee7b7' },
  rejected:       { label: 'Rejected',         bg: 'rgba(244,63,94,0.12)',   border: 'rgba(244,63,94,0.24)',   text: '#fca5a5' },
}

const STAT_CONFIG = [
  { key: 'pendingUsers',      label: 'Pending review',  bg: 'rgba(245,158,11,0.12)',  border: 'rgba(245,158,11,0.22)',  ic: '#fbbf24', Icon: Users },
  { key: 'approvedUsers',     label: 'Approved',         bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.22)', ic: '#6ee7b7', Icon: CheckCircle2 },
  { key: 'rejectedUsers',     label: 'Rejected',         bg: 'rgba(244,63,94,0.12)',  border: 'rgba(244,63,94,0.22)',  ic: '#fca5a5', Icon: ShieldBan },
  { key: 'emailPendingUsers', label: 'Pending OTP',      bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.22)', ic: '#a5b4fc', Icon: ShieldCheck },
]

const TABS = ['Queue', 'All Users']
const STATUS_FILTERS = ['all', 'pending_admin', 'verified', 'rejected', 'pending_email']

function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { logout, user } = useAuth()

  /* ── dashboard state ── */
  const [dashboard, setDashboard] = useState(null)
  const [dashLoading, setDashLoading] = useState(true)
  const [dashError, setDashError] = useState('')
  const [notes, setNotes] = useState({})
  const [busyId, setBusyId] = useState('')

  /* ── users tab state ── */
  const [activeTab, setActiveTab] = useState('Queue')
  const [users, setUsers] = useState([])
  const [usersTotal, setUsersTotal] = useState(0)
  const [usersPage, setUsersPage] = useState(1)
  const [usersPages, setUsersPages] = useState(1)
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedUser, setSelectedUser] = useState(null)    // detail panel
  const [actionNote, setActionNote] = useState('')
  const [actionBusy, setActionBusy] = useState(false)

  /* ── load dashboard ── */
  async function loadDashboard() {
    setDashLoading(true); setDashError('')
    try { setDashboard(await api.get('/admin/dashboard')) }
    catch (err) { setDashError(err.message) }
    finally { setDashLoading(false) }
  }

  /* ── load users ── */
  const loadUsers = useCallback(async (pg = 1) => {
    setUsersLoading(true); setUsersError('')
    try {
      const params = new URLSearchParams({ page: pg, limit: 15 })
      if (search) params.set('search', search)
      if (statusFilter !== 'all') params.set('status', statusFilter)
      const data = await api.get(`/admin/users?${params}`)
      setUsers(data.users)
      setUsersTotal(data.total)
      setUsersPage(data.page)
      setUsersPages(data.pages)
    } catch (err) { setUsersError(err.message) }
    finally { setUsersLoading(false) }
  }, [search, statusFilter])

  useEffect(() => { loadDashboard() }, [])
  useEffect(() => { if (activeTab === 'All Users') loadUsers(1) }, [activeTab, loadUsers])

  /* ── queue actions ── */
  async function handleQueueAction(userId, action) {
    setBusyId(userId)
    try { await api.patch(`/admin/users/${userId}/review`, { action, note: notes[userId] || '' }); await loadDashboard() }
    catch (err) { setDashError(err.message) }
    finally { setBusyId('') }
  }

  /* ── user management actions ── */
  async function handleUserAction(userId, type, note = '') {
    setActionBusy(true)
    try {
      if (type === 'approve') await api.patch(`/admin/users/${userId}/review`, { action: 'approve', note })
      else if (type === 'reject') await api.patch(`/admin/users/${userId}/review`, { action: 'reject', note })
      else if (type === 'reset') await api.patch(`/admin/users/${userId}/reset-status`, {})
      else if (type === 'delete') {
        if (!window.confirm('Permanently delete this user account?')) { setActionBusy(false); return }
        await api.delete(`/admin/users/${userId}`)
        setSelectedUser(null)
      }
      setActionNote('')
      await loadUsers(usersPage)
      await loadDashboard()
      if (type !== 'delete') {
        const updated = users.find(u => u.id === userId)
        if (updated) setSelectedUser({ ...updated })
      }
    } catch (err) { setUsersError(err.message) }
    finally { setActionBusy(false) }
  }

  const adminInitials = initials(user.name)
  const sb = STATUS_BADGE

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-sans)', color: 'var(--text)' }}>
      <div className="page-wrap">

        {/* ── TOPBAR ── */}
        <nav className="topbar" style={{ marginBottom: '2rem' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div className="brand-badge"><span className="brand-font" style={{ fontSize: '0.9rem', fontWeight: 900, color: '#fff' }}>R</span></div>
            <p className="brand-font" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', lineHeight: 1 }}>Rent<span className="glow-text">ify</span></p>
          </Link>

          {/* Tab strip */}
          <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(8,13,30,0.72)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '0.25rem' }}>
            {TABS.map(tab => (
              <button key={tab} type="button" onClick={() => setActiveTab(tab)} style={{ padding: '0.45rem 1.1rem', borderRadius: '14px', border: 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, transition: 'all 0.2s', background: activeTab === tab ? 'linear-gradient(135deg,#4f46e5,#7c3aed)' : 'transparent', color: activeTab === tab ? '#fff' : 'var(--muted)' }}>
                {tab}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <NotificationBell />
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="avatar-badge" style={{ background: 'linear-gradient(135deg,#f43f5e,#d946ef)' }}>{adminInitials}</div>
              <div style={{ lineHeight: 1.2 }}>
                <p style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fff' }}>{user.name}</p>
                <p style={{ fontSize: '0.65rem', color: 'var(--subtle)' }}>Campus admin</p>
              </div>
            </div>
            <button type="button" onClick={() => { logout(); navigate('/admin-login') }} className="btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', fontWeight: 600 }}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </nav>

        {/* ── STATS ── */}
        {!dashLoading && dashboard && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: '0.875rem', marginBottom: '2rem' }}>
            {STAT_CONFIG.map(({ key, label, bg, border, ic, Icon }) => (
              <div key={key} style={{ borderRadius: '22px', padding: '1.125rem 1.25rem', background: bg, border: `1px solid ${border}` }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{label}</p>
                  <Icon size={17} style={{ color: ic }} />
                </div>
                <p className="metric-number" style={{ marginTop: '0.875rem', color: '#fff', fontSize: '2rem' }}>{dashboard.stats[key]}</p>
              </div>
            ))}
          </div>
        )}

        {dashError && <div className="status-banner status-rose" style={{ marginBottom: '1.5rem', fontSize: '0.875rem', color: '#fca5a5' }}>{dashError}</div>}

        {/* ══════════════════════════════════════
            TAB: QUEUE
        ══════════════════════════════════════ */}
        {activeTab === 'Queue' && (
          <div className="dashboard-card" style={{ padding: '1.75rem', marginBottom: '3rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fff' }}>Pending approval queue</h2>
                <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--muted)' }}>Only OTP-verified users appear here.</p>
              </div>
              <button type="button" onClick={loadDashboard} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.82rem', fontWeight: 600 }}>
                <RefreshCw size={13} /> Refresh
              </button>
            </div>

            {dashLoading && <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>Loading queue…</div>}

            {!dashLoading && dashboard?.pendingUsersList.length === 0 && (
              <div className="info-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
                Queue is empty — all verified accounts have been reviewed. ✓
              </div>
            )}

            {!dashLoading && dashboard?.pendingUsersList.map(candidate => (
              <article key={candidate.id} className="info-card" style={{ padding: '1.375rem', marginBottom: '0.875rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1.25rem' }}>
                  {/* Candidate */}
                  <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                      <div className="avatar-badge">{initials(candidate.name)}</div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>{candidate.name}</h3>
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', background: sb.pending_admin.bg, border: `1px solid ${sb.pending_admin.border}`, borderRadius: '10px', padding: '0.18rem 0.55rem', color: sb.pending_admin.text }}>
                        Pending review
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(155px,1fr))', gap: '0.625rem' }}>
                      {[['Email', candidate.email], ['Domain', candidate.campusDomain || '—'], ['OTP', candidate.emailVerified ? 'Verified ✓' : 'Pending'], ['Joined', new Date(candidate.createdAt).toLocaleDateString()]].map(([l, v]) => (
                        <div key={l} className="metric-tile" style={{ padding: '0.625rem 0.875rem' }}>
                          <p className="eyebrow" style={{ fontSize: '0.57rem', color: 'var(--subtle)' }}>{l}</p>
                          <p style={{ marginTop: '0.3rem', fontSize: '0.8rem', fontWeight: 600, color: '#fff', wordBreak: 'break-all' }}>{v}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action panel */}
                  <div className="dashboard-card" style={{ flex: '0 0 250px', padding: '1rem' }}>
                    <label style={{ display: 'block' }}>
                      <span className="form-label" style={{ fontSize: '0.6rem' }}>Note (optional)</span>
                      <div className="form-shell" style={{ alignItems: 'flex-start', paddingTop: '0.5rem', paddingBottom: '0.5rem', minHeight: 'auto' }}>
                        <textarea rows={3} value={notes[candidate.id] || ''} onChange={e => setNotes(c => ({ ...c, [candidate.id]: e.target.value }))} className="input-plain" placeholder="Add a review note…" style={{ resize: 'none', padding: 0 }} />
                      </div>
                    </label>
                    <div style={{ marginTop: '0.75rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <button type="button" onClick={() => handleQueueAction(candidate.id, 'approve')} disabled={busyId === candidate.id} className="btn-primary" style={{ padding: '0.65rem', fontSize: '0.8rem', fontWeight: 700, color: '#fff', opacity: busyId === candidate.id ? 0.7 : 1 }}>
                        <CheckCircle2 size={13} /> {busyId === candidate.id ? '…' : 'Approve'}
                      </button>
                      <button type="button" onClick={() => handleQueueAction(candidate.id, 'reject')} disabled={busyId === candidate.id} style={{ borderRadius: '16px', padding: '0.65rem', fontSize: '0.8rem', fontWeight: 700, border: '1px solid rgba(244,63,94,0.22)', background: 'rgba(244,63,94,0.1)', color: '#fca5a5', cursor: 'pointer', opacity: busyId === candidate.id ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
                        <XCircle size={13} /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* ══════════════════════════════════════
            TAB: ALL USERS
        ══════════════════════════════════════ */}
        {activeTab === 'All Users' && (
          <div style={{ marginBottom: '3rem' }}>
            {/* Search + filter bar */}
            <div className="dashboard-card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.875rem', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="form-shell" style={{ flex: '1 1 260px', minWidth: 0 }}>
                <Search size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                <input type="text" className="input-plain" placeholder="Search name, email or domain…" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && loadUsers(1)} style={{ padding: '0.5rem 0' }} />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {STATUS_FILTERS.map(s => {
                  const cfg = s === 'all' ? { label: 'All', bg: 'rgba(30,40,80,0.8)', border: 'rgba(255,255,255,0.1)', text: '#e2e8f0' } : { ...sb[s], label: sb[s]?.label }
                  const active = statusFilter === s
                  return (
                    <button key={s} type="button" onClick={() => { setStatusFilter(s); setUsersPage(1) }} style={{ padding: '0.375rem 0.875rem', borderRadius: '12px', border: `1px solid ${active ? cfg.border : 'rgba(255,255,255,0.08)'}`, background: active ? cfg.bg : 'transparent', color: active ? cfg.text : 'var(--muted)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.18s' }}>
                      {cfg.label}
                    </button>
                  )
                })}
                <button type="button" onClick={() => loadUsers(usersPage)} className="btn-secondary" style={{ padding: '0.375rem 0.875rem', fontSize: '0.78rem', fontWeight: 600 }}>
                  <RefreshCw size={13} />
                </button>
              </div>
            </div>

            {usersError && <div className="status-banner status-rose" style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#fca5a5' }}>{usersError}</div>}

            {/* Two-col: list + detail panel */}
            <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: selectedUser ? '1fr 360px' : '1fr' }}>
              {/* User list */}
              <div className="dashboard-card" style={{ padding: '1.25rem' }}>
                <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '1rem' }}>
                  {usersLoading ? 'Loading…' : `${usersTotal} user${usersTotal !== 1 ? 's' : ''} found`}
                </p>

                {!usersLoading && users.length === 0 && (
                  <div className="info-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>No users match your filter.</div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                  {users.map(u => {
                    const badge = sb[u.verificationStatus] || sb.pending_email
                    const isSelected = selectedUser?.id === u.id
                    return (
                      <div key={u.id} onClick={() => { setSelectedUser(isSelected ? null : u); setActionNote('') }} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.875rem 1rem', borderRadius: '18px', border: `1px solid ${isSelected ? 'rgba(99,102,241,0.35)' : 'rgba(255,255,255,0.07)'}`, background: isSelected ? 'rgba(99,102,241,0.08)' : 'rgba(8,13,30,0.6)', cursor: 'pointer', transition: 'all 0.2s' }}>
                        <div className="avatar-badge" style={{ width: 38, height: 38, fontSize: '0.78rem', flexShrink: 0 }}>{initials(u.name)}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                            <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>{u.name}</p>
                            <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', background: badge.bg, border: `1px solid ${badge.border}`, borderRadius: '8px', padding: '0.14rem 0.45rem', color: badge.text }}>{badge.label}</span>
                          </div>
                          <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</p>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--subtle)', flexShrink: 0 }}>{new Date(u.createdAt).toLocaleDateString()}</p>
                      </div>
                    )
                  })}
                </div>

                {/* Pagination */}
                {usersPages > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.25rem' }}>
                    <button type="button" onClick={() => loadUsers(usersPage - 1)} disabled={usersPage <= 1} className="btn-secondary" style={{ padding: '0.4rem 0.875rem', fontSize: '0.8rem', opacity: usersPage <= 1 ? 0.5 : 1 }}>
                      <ChevronLeft size={14} /> Prev
                    </button>
                    <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Page {usersPage} of {usersPages}</span>
                    <button type="button" onClick={() => loadUsers(usersPage + 1)} disabled={usersPage >= usersPages} className="btn-secondary" style={{ padding: '0.4rem 0.875rem', fontSize: '0.8rem', opacity: usersPage >= usersPages ? 0.5 : 1 }}>
                      Next <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Detail panel */}
              {selectedUser && (() => {
                const u = selectedUser
                const badge = sb[u.verificationStatus] || sb.pending_email
                return (
                  <div className="dashboard-card" style={{ padding: '1.5rem', alignSelf: 'flex-start', position: 'sticky', top: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.25rem' }}>
                      <div className="avatar-badge" style={{ width: 48, height: 48, fontSize: '1rem', flexShrink: 0 }}>{initials(u.name)}</div>
                      <div>
                        <p style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>{u.name}</p>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', background: badge.bg, border: `1px solid ${badge.border}`, borderRadius: '8px', padding: '0.14rem 0.45rem', color: badge.text }}>{badge.label}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
                      {[['Email', u.email], ['Campus domain', u.campusDomain || '—'], ['OTP verified', u.emailVerified ? 'Yes ✓' : 'No'], ['Joined', new Date(u.createdAt).toLocaleDateString()], ['Last login', u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : '—']].map(([l, v]) => (
                        <div key={l} className="metric-tile" style={{ padding: '0.625rem 0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                          <p style={{ fontSize: '0.75rem', color: 'var(--muted)', flexShrink: 0 }}>{l}</p>
                          <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff', textAlign: 'right', wordBreak: 'break-all' }}>{v}</p>
                        </div>
                      ))}
                    </div>

                    {u.adminReviewNote && (
                      <div className="info-card" style={{ padding: '0.75rem', marginBottom: '1rem' }}>
                        <p className="eyebrow" style={{ fontSize: '0.58rem', color: 'var(--subtle)', marginBottom: '0.25rem' }}>Admin note</p>
                        <p style={{ fontSize: '0.82rem', color: '#e2e8f0' }}>{u.adminReviewNote}</p>
                      </div>
                    )}

                    {/* Action note */}
                    <label style={{ display: 'block', marginBottom: '0.875rem' }}>
                      <span className="form-label" style={{ fontSize: '0.6rem' }}>Action note</span>
                      <div className="form-shell" style={{ alignItems: 'flex-start', paddingTop: '0.5rem', paddingBottom: '0.5rem', minHeight: 'auto' }}>
                        <textarea rows={2} value={actionNote} onChange={e => setActionNote(e.target.value)} className="input-plain" placeholder="Reason for action…" style={{ resize: 'none', padding: 0 }} />
                      </div>
                    </label>

                    {/* Actions */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {u.verificationStatus === 'pending_admin' && u.emailVerified && (
                        <>
                          <button type="button" disabled={actionBusy} onClick={() => handleUserAction(u.id, 'approve', actionNote)} className="btn-primary" style={{ padding: '0.7rem', fontSize: '0.82rem', fontWeight: 700, color: '#fff', opacity: actionBusy ? 0.7 : 1 }}>
                            <BadgeCheck size={14} /> Approve user
                          </button>
                          <button type="button" disabled={actionBusy} onClick={() => handleUserAction(u.id, 'reject', actionNote)} style={{ borderRadius: '16px', padding: '0.7rem', fontSize: '0.82rem', fontWeight: 700, border: '1px solid rgba(244,63,94,0.22)', background: 'rgba(244,63,94,0.1)', color: '#fca5a5', cursor: 'pointer', opacity: actionBusy ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
                            <XCircle size={14} /> Reject user
                          </button>
                        </>
                      )}
                      {(u.verificationStatus === 'verified' || u.verificationStatus === 'rejected') && u.emailVerified && (
                        <button type="button" disabled={actionBusy} onClick={() => handleUserAction(u.id, 'reset', '')} style={{ borderRadius: '16px', padding: '0.7rem', fontSize: '0.82rem', fontWeight: 700, border: '1px solid rgba(245,158,11,0.22)', background: 'rgba(245,158,11,0.1)', color: '#fbbf24', cursor: 'pointer', opacity: actionBusy ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
                          <RotateCcw size={14} /> Reset to pending
                        </button>
                      )}
                      <button type="button" disabled={actionBusy} onClick={() => handleUserAction(u.id, 'delete')} style={{ borderRadius: '16px', padding: '0.7rem', fontSize: '0.82rem', fontWeight: 700, border: '1px solid rgba(100,116,139,0.2)', background: 'transparent', color: 'var(--subtle)', cursor: 'pointer', opacity: actionBusy ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem' }}>
                        <Trash2 size={14} /> Delete account
                      </button>
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
