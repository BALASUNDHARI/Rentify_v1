import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  BadgeCheck, BookOpen, ChevronRight, Clock, Home, LogOut, PackageCheck,
  PlusCircle, Search, User as UserIcon, X, Upload, Trash2, MessageCircle
} from 'lucide-react'
import NotificationBell from '../components/NotificationBell'
import ChatModal from '../components/ChatModal'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

const CATEGORIES = ['All', 'Electronics', 'Photography', 'Computing', 'Sports', 'Books', 'Clothing', 'Furniture', 'Other']
const TABS = [
  { id: 'home',       label: 'Home',       Icon: Home },
  { id: 'rentals',    label: 'My Rentals', Icon: PackageCheck },
  { id: 'history',   label: 'History',    Icon: Clock },
  { id: 'profile',   label: 'Profile',    Icon: UserIcon },
]

const STATUS_META = {
  pending_email:  { title: 'Verify your email first', copy: 'Complete OTP verification to enter the admin review queue.', color: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)', btn: 'Verify OTP', to: '/verify' },
  pending_admin:  { title: 'Waiting for admin approval', copy: 'Your email is verified. A campus admin is reviewing your profile before access unlocks.', color: 'rgba(14,165,233,0.12)', border: 'rgba(14,165,233,0.25)', btn: null },
  rejected:       { title: 'Access denied by admin', copy: null, color: 'rgba(244,63,94,0.12)', border: 'rgba(244,63,94,0.25)', btn: null },
}

const backendBase = 'http://localhost:5000'

function photoUrl(filename) {
  if (!filename) return null
  if (filename.startsWith('http')) return filename
  return `${backendBase}/uploads/${filename}`
}

function ini(name = '') {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

/* ─── Lock Screen ─── */
function LockScreen({ user }) {
  const m = STATUS_META[user.verificationStatus] || STATUS_META.pending_admin
  return (
    <div style={{ minHeight: 'calc(100vh - 80px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1.25rem' }}>
      <div style={{ width: '100%', maxWidth: '500px', borderRadius: '36px', border: `1px solid ${m.border}`, background: m.color, padding: '2.5rem 2rem', textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: '22px', background: 'rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
          <BadgeCheck size={30} style={{ color: '#a5b4fc' }} />
        </div>
        <h2 className="brand-font" style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff' }}>{m.title}</h2>
        <p style={{ marginTop: '0.875rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.7 }}>
          {m.copy || (user.adminReviewNote || 'Contact your campus admin for details about the rejection.')}
        </p>
        {m.btn && (
          <Link to={m.to} className="btn-primary" style={{ marginTop: '1.75rem', display: 'inline-flex', padding: '0.875rem 2rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>{m.btn}</Link>
        )}
      </div>
    </div>
  )
}

/* ─── Rental Card ─── */
function RentalCard({ rental, onBook }) {
  const photo = rental.photos?.[0]
  return (
    <article className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', borderRadius: '24px' }}>
      <Link to={`/items/${rental._id}`} style={{ height: 180, background: 'rgba(8,13,30,0.9)', position: 'relative', overflow: 'hidden', display: 'block' }}>
        {photo ? (
          <img src={photoUrl(photo)} alt={rental.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--subtle)', fontSize: '0.8rem' }}>No photo</div>
        )}
        <span style={{ position: 'absolute', top: 10, right: 10, fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', background: 'rgba(99,102,241,0.85)', borderRadius: '10px', padding: '0.2rem 0.55rem', color: '#fff' }}>{rental.category}</span>
      </Link>
      <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Link to={`/items/${rental._id}`} style={{ width: 'fit-content' }}>
          <h3 style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{rental.title}</h3>
        </Link>
        <p style={{ marginTop: '0.375rem', fontSize: '0.8rem', color: 'var(--muted)', flex: 1 }}>{rental.description?.slice(0, 80) || ''}{rental.description?.length > 80 ? '…' : ''}</p>
        <div style={{ marginTop: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>₹{rental.pricePerDay}<span style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--muted)' }}>/day</span></p>
            <p style={{ fontSize: '0.72rem', color: 'var(--subtle)' }}>{rental.owner?.name || 'Campus user'}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
            <Link to={`/items/${rental._id}`} className="btn-secondary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.78rem', fontWeight: 700 }}>
              Details
            </Link>
            <button type="button" onClick={() => onBook(rental)} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
              Request
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

/* ─── Add Rental Modal ─── */
function AddRentalModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', category: 'Other', description: '', pricePerDay: '' })
  const [files, setFiles] = useState([])
  const [previews, setPreviews] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef()

  function update(k) { return e => setForm(c => ({ ...c, [k]: e.target.value })) }

  function handleFiles(picked) {
    const arr = Array.from(picked).slice(0, 5)
    setFiles(arr)
    setPreviews(arr.map(f => URL.createObjectURL(f)))
  }

  function removePreview(i) {
    setFiles(f => f.filter((_, j) => j !== i))
    setPreviews(p => p.filter((_, j) => j !== i))
  }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setSubmitting(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      files.forEach(f => fd.append('photos', f))

      const token = localStorage.getItem('rentify_token')
      const res = await fetch('/api/rentals', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to create listing.')
      onCreated(data.rental)
    } catch (err) { setError(err.message) }
    finally { setSubmitting(false) }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem' }}>
      <div style={{ width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '36px', border: '1px solid rgba(255,255,255,0.08)', background: '#070d20' }}>
        <div style={{ padding: '1.75rem 2rem', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fff' }}>Add rental listing</h2>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.07)', border: 'none', borderRadius: '12px', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--muted)' }}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ padding: '1.75rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
          <label style={{ display: 'block' }}>
            <span className="form-label">Title</span>
            <div className="form-shell"><input className="input-plain" required value={form.title} onChange={update('title')} placeholder="e.g. DSLR Camera Kit" /></div>
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            <label style={{ display: 'block' }}>
              <span className="form-label">Category</span>
              <div className="form-shell" style={{ padding: '0 0.75rem' }}>
                <select className="input-plain" value={form.category} onChange={update('category')} style={{ appearance: 'none' }}>
                  {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </label>
            <label style={{ display: 'block' }}>
              <span className="form-label">Price / day (₹)</span>
              <div className="form-shell"><input className="input-plain" type="number" min="1" required value={form.pricePerDay} onChange={update('pricePerDay')} placeholder="100" /></div>
            </label>
          </div>
          <label style={{ display: 'block' }}>
            <span className="form-label">Description</span>
            <div className="form-shell" style={{ alignItems: 'flex-start', paddingTop: '0.625rem', paddingBottom: '0.625rem' }}>
              <textarea className="input-plain" rows={3} value={form.description} onChange={update('description')} placeholder="Condition, what's included, availability…" style={{ resize: 'none', padding: 0 }} />
            </div>
          </label>

          {/* Photo upload */}
          <div>
            <span className="form-label">Photos (up to 5)</span>
            <div
              onClick={() => inputRef.current?.click()}
              style={{ marginTop: '0.5rem', border: '2px dashed rgba(99,102,241,0.3)', borderRadius: '20px', padding: '1.25rem', textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.2s' }}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
            >
              <Upload size={22} style={{ color: '#a5b4fc', margin: '0 auto 0.5rem' }} />
              <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Click or drag images here</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--subtle)', marginTop: '0.25rem' }}>JPG, PNG, WEBP · 5 MB max each</p>
              <input ref={inputRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={e => handleFiles(e.target.files)} />
            </div>
            {previews.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(100px,1fr))', gap: '0.625rem', marginTop: '0.875rem' }}>
                {previews.map((src, i) => (
                  <div key={i} style={{ position: 'relative', height: 100, borderRadius: '14px', overflow: 'hidden' }}>
                    <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button type="button" onClick={() => removePreview(i)} style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.65)', border: 'none', borderRadius: '8px', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}><X size={12} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <div className="status-banner status-rose" style={{ fontSize: '0.85rem', color: '#fca5a5' }}>{error}</div>}
          <button type="submit" disabled={submitting} className="btn-primary" style={{ padding: '0.95rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff', opacity: submitting ? 0.7 : 1 }}>
            {submitting ? 'Publishing…' : 'Publish listing'}
          </button>
        </form>
      </div>
    </div>
  )
}

/* ─── Book Modal ─── */
function BookModal({ rental, onClose, onBooked }) {
  const today = new Date().toISOString().split('T')[0]
  const [form, setForm] = useState({ fromDate: today, toDate: today, message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setSubmitting(true)
    try {
      const data = await api.post('/bookings', { rentalId: rental._id, ...form })
      onBooked(data.booking)
    } catch (err) { setError(err.message) }
    finally { setSubmitting(false) }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem' }}>
      <div style={{ width: '100%', maxWidth: '460px', borderRadius: '36px', border: '1px solid rgba(255,255,255,0.08)', background: '#070d20', padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <h2 className="brand-font" style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff' }}>Request rental</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginTop: '0.25rem' }}>{rental.title} · ₹{rental.pricePerDay}/day</p>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.07)', border: 'none', borderRadius: '12px', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--muted)' }}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {['fromDate', 'toDate'].map(k => (
              <label key={k} style={{ display: 'block' }}>
                <span className="form-label">{k === 'fromDate' ? 'From' : 'To'}</span>
                <div className="form-shell"><input className="input-plain" type="date" required value={form[k]} min={today} onChange={e => setForm(c => ({ ...c, [k]: e.target.value }))} /></div>
              </label>
            ))}
          </div>
          <label style={{ display: 'block' }}>
            <span className="form-label">Message (optional)</span>
            <div className="form-shell" style={{ alignItems: 'flex-start', paddingTop: '0.5rem', paddingBottom: '0.5rem' }}>
              <textarea className="input-plain" rows={2} value={form.message} onChange={e => setForm(c => ({ ...c, message: e.target.value }))} placeholder="Tell the owner why you need it…" style={{ resize: 'none', padding: 0 }} />
            </div>
          </label>
          {error && <div className="status-banner status-rose" style={{ fontSize: '0.85rem', color: '#fca5a5' }}>{error}</div>}
          <button type="submit" disabled={submitting} className="btn-primary" style={{ padding: '0.875rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff', opacity: submitting ? 0.7 : 1 }}>
            {submitting ? 'Sending request…' : 'Send rental request'}
          </button>
        </form>
      </div>
    </div>
  )
}

/* ─── HOME TAB ─── */
function HomeTab({ user }) {
  const [rentals, setRentals] = useState([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookTarget, setBookTarget] = useState(null)
  const [successMsg, setSuccessMsg] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (category !== 'All') params.set('category', category)
      const data = await api.get(`/rentals?${params}`)
      setRentals(data.rentals); setTotal(data.total)
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [search, category])

  useEffect(() => { load() }, [load])

  return (
    <div>
      {/* Search */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div className="form-shell" style={{ flex: '1 1 260px' }}>
          <Search size={16} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          <input className="input-plain" placeholder="Search campus rentals…" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()} style={{ padding: '0.5rem 0' }} />
        </div>
      </div>

      {/* Category chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.75rem' }}>
        {CATEGORIES.map(c => (
          <button key={c} type="button" onClick={() => setCategory(c)} style={{ padding: '0.375rem 0.875rem', borderRadius: '12px', border: `1px solid ${category === c ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}`, background: category === c ? 'rgba(99,102,241,0.14)' : 'transparent', color: category === c ? '#a5b4fc' : 'var(--muted)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.18s' }}>
            {c}
          </button>
        ))}
      </div>

      {successMsg && <div className="status-banner status-emerald" style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#a7f3d0' }}>{successMsg}</div>}
      {error && <div className="status-banner status-rose" style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#fca5a5' }}>{error}</div>}

      {loading && <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>Loading campus listings…</div>}

      {!loading && rentals.length === 0 && (
        <div className="dashboard-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
          No rentals found. Try a different search or filter, or add your own listing!
        </div>
      )}

      <div style={{ display: 'grid', gap: '1.125rem', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))' }}>
        {rentals.map(r => <RentalCard key={r._id} rental={r} onBook={setBookTarget} />)}
      </div>

      {!loading && total > rentals.length && (
        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--muted)' }}>{total - rentals.length} more listings available — refine your search to narrow results.</p>
      )}

      {/* Footer */}
      <footer style={{ marginTop: '4rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.875rem' }}>
        <p style={{ fontSize: '0.82rem', color: 'var(--subtle)' }}>Rentify — Campus trust-first rental marketplace</p>
        <p style={{ fontSize: '0.82rem', color: 'var(--subtle)' }}>Only verified campus users can rent or lend.</p>
      </footer>

      {bookTarget && (
        <BookModal
          rental={bookTarget}
          onClose={() => setBookTarget(null)}
          onBooked={() => { setBookTarget(null); setSuccessMsg('Rental request sent! Check History to track it.'); setTimeout(() => setSuccessMsg(''), 5000) }}
        />
      )}
    </div>
  )
}

/* ─── MY RENTALS TAB ─── */
function MyRentalsTab() {
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [deleting, setDeleting] = useState('')

  async function load() {
    setLoading(true); setError('')
    try { const data = await api.get('/rentals/mine'); setRentals(data.rentals) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id) {
    if (!window.confirm('Delete this listing?')) return
    setDeleting(id)
    try { await api.delete(`/rentals/${id}`); setRentals(r => r.filter(x => x._id !== id)) }
    catch (err) { setError(err.message) }
    finally { setDeleting('') }
  }

  async function toggleAvail(rental) {
    try {
      const data = await api.patch(`/rentals/${rental._id}`, { isAvailable: !rental.isAvailable })
      setRentals(r => r.map(x => x._id === rental._id ? data.rental : x))
    } catch (err) { setError(err.message) }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="brand-font" style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff' }}>My listings</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginTop: '0.25rem' }}>Items you've listed for campus rental.</p>
        </div>
        <button type="button" onClick={() => setShowAdd(true)} className="btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '0.875rem', fontWeight: 700, color: '#fff' }}>
          <PlusCircle size={16} /> Add Rental
        </button>
      </div>

      {error && <div className="status-banner status-rose" style={{ marginBottom: '1rem', fontSize: '0.875rem', color: '#fca5a5' }}>{error}</div>}
      {loading && <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>Loading…</div>}

      {!loading && rentals.length === 0 && (
        <div className="dashboard-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <PlusCircle size={32} style={{ color: 'var(--subtle)', margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>No listings yet. Add your first rental item!</p>
          <button type="button" onClick={() => setShowAdd(true)} className="btn-primary" style={{ marginTop: '1.25rem', padding: '0.75rem 1.5rem', fontSize: '0.875rem', fontWeight: 700, color: '#fff' }}>
            <PlusCircle size={15} /> Add first listing
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))' }}>
        {rentals.map(r => {
          const photo = r.photos?.[0]
          return (
            <div key={r._id} className="dashboard-card" style={{ overflow: 'hidden', borderRadius: '24px' }}>
              <div style={{ height: 160, background: 'rgba(8,13,30,0.9)', position: 'relative', overflow: 'hidden' }}>
                {photo ? <img src={photoUrl(photo)} alt={r.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--subtle)', fontSize: '0.8rem' }}>No photo</div>
                )}
                <span style={{ position: 'absolute', top: 10, left: 10, fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', background: 'rgba(8,13,30,0.82)', borderRadius: '10px', padding: '0.2rem 0.55rem', color: '#a5b4fc', letterSpacing: '0.1em' }}>{r.category}</span>
                <span style={{ position: 'absolute', top: 10, right: 10, fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', background: r.isAvailable ? 'rgba(16,185,129,0.85)' : 'rgba(244,63,94,0.85)', borderRadius: '10px', padding: '0.2rem 0.55rem', color: '#fff' }}>{r.isAvailable ? 'Available' : 'Unavailable'}</span>
              </div>
              <div style={{ padding: '1rem' }}>
                <h3 style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{r.title}</h3>
                <p style={{ marginTop: '0.25rem', fontSize: '1rem', fontWeight: 800, color: '#fff' }}>₹{r.pricePerDay}<span style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--muted)' }}>/day</span></p>
                <div style={{ marginTop: '0.875rem', display: 'flex', gap: '0.5rem' }}>
                  <button type="button" onClick={() => toggleAvail(r)} style={{ flex: 1, padding: '0.5rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'var(--muted)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>
                    {r.isAvailable ? 'Mark unavail.' : 'Mark avail.'}
                  </button>
                  <button type="button" disabled={deleting === r._id} onClick={() => handleDelete(r._id)} style={{ width: 36, height: 36, borderRadius: '12px', border: '1px solid rgba(244,63,94,0.2)', background: 'rgba(244,63,94,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, color: '#fca5a5' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {showAdd && <AddRentalModal onClose={() => setShowAdd(false)} onCreated={r => { setRentals(prev => [r, ...prev]); setShowAdd(false) }} />}
    </div>
  )
}

/* ─── HISTORY TAB ─── */
function HistoryTab() {
  const [data, setData] = useState({ asRenter: [], asOwner: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeChat, setActiveChat] = useState(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const chatParam = searchParams.get('chat')

  useEffect(() => {
    (async () => {
      try { setData(await api.get('/bookings/mine')) }
      catch (err) { setError(err.message) }
      finally { setLoading(false) }
    })()
  }, [])

  useEffect(() => {
    if (chatParam && !loading) {
      let b = data.asRenter.find(x => x._id === chatParam)
      if (b) {
        setActiveChat({ ...b, isOwnerView: false })
      } else {
        b = data.asOwner.find(x => x._id === chatParam)
        if (b) setActiveChat({ ...b, isOwnerView: true })
      }
    }
  }, [chatParam, data, loading])

  async function handleStatusUpdate(bookingId, status) {
    try {
      setLoading(true)
      await api.patch(`/bookings/${bookingId}/status`, { status })
      const d = await api.get('/bookings/mine')
      setData(d)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const statusColor = { pending: '#fbbf24', active: '#6ee7b7', returned: '#a5b4fc', cancelled: '#fca5a5' }

  function BookingRow({ b, side }) {
    const photo = b.rental?.photos?.[0]
    const person = side === 'renter' ? b.owner : b.renter
    return (
      <div className="info-card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem', padding: '1rem 1.125rem' }}>
        <div style={{ width: 52, height: 52, borderRadius: '14px', overflow: 'hidden', flexShrink: 0, background: 'rgba(8,13,30,0.9)' }}>
          {photo ? <img src={photoUrl(photo)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--subtle)', fontSize: '0.65rem' }}>No img</div>}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>{b.rental?.title}</p>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '2px' }}>{side === 'renter' ? `Owner: ${person?.name}` : `Renter: ${person?.name}`} · ₹{b.rental?.pricePerDay}/day</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--subtle)', marginTop: '2px' }}>{new Date(b.fromDate).toLocaleDateString()} – {new Date(b.toDate).toLocaleDateString()}</p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {side === 'owner' && b.status === 'pending' && (
            <>
              <button disabled={loading} type="button" onClick={() => handleStatusUpdate(b._id, 'active')} style={{ padding: '0.45rem 0.85rem', fontSize: '0.75rem', fontWeight: 700, borderRadius: '12px', background: 'rgba(16,185,129,0.15)', color: '#6ee7b7', border: '1px solid rgba(16,185,129,0.3)', cursor: 'pointer' }}>Approve</button>
              <button disabled={loading} type="button" onClick={() => handleStatusUpdate(b._id, 'cancelled')} style={{ padding: '0.45rem 0.85rem', fontSize: '0.75rem', fontWeight: 700, borderRadius: '12px', background: 'rgba(244,63,94,0.15)', color: '#fca5a5', border: '1px solid rgba(244,63,94,0.3)', cursor: 'pointer' }}>Reject</button>
            </>
          )}
          {side === 'owner' && b.status === 'active' && (
            <button disabled={loading} type="button" onClick={() => handleStatusUpdate(b._id, 'returned')} style={{ padding: '0.45rem 0.85rem', fontSize: '0.75rem', fontWeight: 700, borderRadius: '12px', background: 'rgba(56,189,248,0.15)', color: '#7dd3fc', border: '1px solid rgba(56,189,248,0.3)', cursor: 'pointer' }}>Mark Returned</button>
          )}
          <button type="button" onClick={() => setActiveChat({ ...b, isOwnerView: side === 'owner' })} className="btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '12px' }}>
            <MessageCircle size={14} /> Chat
          </button>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0.2rem 0.6rem', borderRadius: '10px', background: `${statusColor[b.status]}20`, color: statusColor[b.status], border: `1px solid ${statusColor[b.status]}40` }}>{b.status}</span>
        </div>
      </div>
    )
  }

  if (loading) return <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>Loading history…</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {error && <div className="status-banner status-rose" style={{ fontSize: '0.875rem', color: '#fca5a5' }}>{error}</div>}

      <section>
        <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fff', marginBottom: '1rem' }}>Items I rented</h2>
        {data.asRenter.length === 0 ? <div className="info-card" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>No rental bookings yet. Browse the Home tab to request a rental.</div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>{data.asRenter.map(b => <BookingRow key={b._id} b={b} side="renter" />)}</div>}
      </section>

      <section>
        <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fff', marginBottom: '1rem' }}>Items I lent</h2>
        {data.asOwner.length === 0 ? <div className="info-card" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>No one has booked your listings yet.</div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>{data.asOwner.map(b => <BookingRow key={b._id} b={b} side="owner" />)}</div>}
      </section>

      {activeChat && (
        <ChatModal 
          booking={activeChat} 
          onClose={() => {
            setActiveChat(null)
            if (chatParam) {
              searchParams.delete('chat')
              setSearchParams(searchParams)
            }
          }} 
        />
      )}
    </div>
  )
}

/* ─── PROFILE TAB ─── */
function ProfileTab({ user, setUser }) {
  const { updateUser } = useAuth()
  const [name, setName] = useState(user.name)
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  async function handleSave(e) {
    e.preventDefault(); setMsg(''); setError(''); setSaving(true)
    try {
      const payload = { name }
      if (newPw) { payload.currentPassword = currentPw; payload.newPassword = newPw }
      const data = await api.patch('/auth/profile', payload)
      setMsg(data.message)
      if (updateUser) updateUser(data.user)
      setCurrentPw(''); setNewPw('')
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  const statusBadge = { pending_email: { label: 'Pending OTP', color: '#fbbf24' }, pending_admin: { label: 'Pending review', color: '#67e8f9' }, verified: { label: 'Verified ✓', color: '#6ee7b7' }, rejected: { label: 'Rejected', color: '#fca5a5' } }
  const badge = statusBadge[user.verificationStatus] || statusBadge.pending_email

  return (
    <div style={{ maxWidth: '560px' }}>
      <h2 className="brand-font" style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff', marginBottom: '1.75rem' }}>Profile settings</h2>

      {/* Status card */}
      <div className="dashboard-card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div className="avatar-badge" style={{ width: 52, height: 52, fontSize: '1.1rem', flexShrink: 0 }}>{ini(user.name)}</div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>{user.name}</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{user.email}</p>
        </div>
        <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', padding: '0.2rem 0.6rem', borderRadius: '10px', background: `${badge.color}20`, color: badge.color, border: `1px solid ${badge.color}40` }}>{badge.label}</span>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <label style={{ display: 'block' }}>
          <span className="form-label">Full name</span>
          <div className="form-shell"><input className="input-plain" value={name} onChange={e => setName(e.target.value)} /></div>
        </label>

        <div className="info-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[['Campus email', user.email], ['Campus domain', user.campusDomain || '—'], ['Role', user.role]].map(([l, v]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{l}</p>
              <p style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fff' }}>{v}</p>
            </div>
          ))}
        </div>

        <p className="eyebrow" style={{ fontSize: '0.62rem', color: 'var(--subtle)', marginTop: '0.5rem' }}>Change password (optional)</p>
        <label style={{ display: 'block' }}>
          <span className="form-label">Current password</span>
          <div className="form-shell"><input className="input-plain" type="password" value={currentPw} onChange={e => setCurrentPw(e.target.value)} placeholder="Leave blank to keep current" /></div>
        </label>
        <label style={{ display: 'block' }}>
          <span className="form-label">New password</span>
          <div className="form-shell"><input className="input-plain" type="password" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="Minimum 6 characters" /></div>
        </label>

        {msg && <div className="status-banner status-emerald" style={{ fontSize: '0.875rem', color: '#a7f3d0' }}>{msg}</div>}
        {error && <div className="status-banner status-rose" style={{ fontSize: '0.875rem', color: '#fca5a5' }}>{error}</div>}

        <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '0.95rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff', opacity: saving ? 0.7 : 1 }}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}

/* ─── MAIN DASHBOARD ─── */
export default function UserDashboard() {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState('home')
  const isVerified = user.isVerified && user.verificationStatus === 'verified'

  useEffect(() => {
    if (searchParams.get('chat')) setActiveTab('history')
  }, [searchParams])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-sans)', color: 'var(--text)' }}>
      <div className="page-wrap">
        {/* ─── TOPBAR ─── */}
        <nav className="topbar" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div className="brand-badge"><span className="brand-font" style={{ fontSize: '0.9rem', fontWeight: 900, color: '#fff' }}>R</span></div>
            <p className="brand-font" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', lineHeight: 1 }}>Rent<span className="glow-text">ify</span></p>
          </Link>

          {/* Tab strip — only if verified */}
          {isVerified && (
            <div style={{ display: 'flex', gap: '0.2rem', background: 'rgba(8,13,30,0.72)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px', padding: '0.2rem' }}>
              {TABS.map(({ id, label, Icon }) => (
                <button key={id} type="button" onClick={() => setActiveTab(id)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 0.875rem', borderRadius: '14px', border: 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, transition: 'all 0.2s', background: activeTab === id ? 'linear-gradient(135deg,#4f46e5,#7c3aed)' : 'transparent', color: activeTab === id ? '#fff' : 'var(--muted)' }}>
                  <Icon size={14} />{label}
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: 'auto' }}>
            <NotificationBell />
            <div className="avatar-badge">{ini(user.name)}</div>
            <button type="button" onClick={() => { logout(); navigate('/login') }} className="btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', fontWeight: 600 }}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </nav>

        <div style={{ paddingBottom: '4rem' }}>
          {!isVerified ? (
            <LockScreen user={user} />
          ) : (
            <>
              {activeTab === 'home' && <HomeTab user={user} />}
              {activeTab === 'rentals' && <MyRentalsTab />}
              {activeTab === 'history' && <HistoryTab />}
              {activeTab === 'profile' && <ProfileTab user={user} />}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
