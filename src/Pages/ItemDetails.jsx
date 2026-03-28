import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  X,
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

const backendBase = 'http://localhost:5000'

function photoUrl(filename) {
  if (!filename) return null
  if (filename.startsWith('http')) return filename
  return `${backendBase}/uploads/${filename}`
}

function ini(name = '') {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function formatDate(value) {
  if (!value) return 'Recently added'
  return new Date(value).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function PhotoStage({ rental, activeIndex, setActiveIndex }) {
  const photos = rental.photos || []
  const activePhoto = photos[activeIndex]

  function step(direction) {
    if (!photos.length) return
    setActiveIndex(current => {
      const next = current + direction
      if (next < 0) return photos.length - 1
      if (next >= photos.length) return 0
      return next
    })
  }

  return (
    <section className="dashboard-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      <div style={{ position: 'relative', minHeight: 340, borderRadius: '28px', overflow: 'hidden', background: 'rgba(7,12,28,0.9)' }}>
        {activePhoto ? (
          <img src={photoUrl(activePhoto)} alt={rental.title} style={{ width: '100%', height: '100%', minHeight: 340, objectFit: 'cover' }} />
        ) : (
          <div style={{ minHeight: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--subtle)', fontSize: '0.95rem' }}>
            No photo uploaded for this item
          </div>
        )}

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              style={{
                position: 'absolute',
                top: '50%',
                left: 14,
                transform: 'translateY(-50%)',
                width: 42,
                height: 42,
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(5,8,22,0.78)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              style={{
                position: 'absolute',
                top: '50%',
                right: 14,
                transform: 'translateY(-50%)',
                width: 42,
                height: 42,
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(5,8,22,0.78)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fill,minmax(88px,1fr))' }}>
          {photos.map((photo, index) => (
            <button
              key={`${photo}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              style={{
                height: 84,
                borderRadius: '18px',
                overflow: 'hidden',
                border: index === activeIndex ? '2px solid rgba(99,102,241,0.95)' : '1px solid rgba(255,255,255,0.08)',
                padding: 0,
                background: 'rgba(8,13,30,0.9)',
                cursor: 'pointer',
              }}
            >
              <img src={photoUrl(photo)} alt={`${rental.title} preview ${index + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

function BookingCard({ rental, disabled, disabledReason, onBooked }) {
  const today = new Date().toISOString().split('T')[0]
  const [form, setForm] = useState({ fromDate: today, toDate: today, message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (form.toDate < form.fromDate) {
      setError('Return date must be on or after the start date.')
      return
    }

    setSubmitting(true)
    try {
      await api.post('/bookings', { rentalId: rental._id, ...form })
      setSuccess('Rental request sent to the owner.')
      setForm({ fromDate: today, toDate: today, message: '' })
      onBooked?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="dashboard-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <p className="eyebrow" style={{ color: '#a5b4fc' }}>Rent Now</p>
        <h2 className="brand-font" style={{ fontSize: '1.7rem', fontWeight: 900, color: '#fff', marginTop: '0.4rem' }}>Request this item</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.92rem', marginTop: '0.35rem' }}>
          Choose the dates and add a note so the owner knows what you need.
        </p>
      </div>

      {!disabled ? (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gap: '0.875rem', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))' }}>
            <label style={{ display: 'block' }}>
              <span className="form-label">From</span>
              <div className="form-shell">
                <input
                  className="input-plain"
                  type="date"
                  min={today}
                  required
                  value={form.fromDate}
                  onChange={event => setForm(current => ({ ...current, fromDate: event.target.value }))}
                />
              </div>
            </label>
            <label style={{ display: 'block' }}>
              <span className="form-label">To</span>
              <div className="form-shell">
                <input
                  className="input-plain"
                  type="date"
                  min={form.fromDate}
                  required
                  value={form.toDate}
                  onChange={event => setForm(current => ({ ...current, toDate: event.target.value }))}
                />
              </div>
            </label>
          </div>

          <label style={{ display: 'block' }}>
            <span className="form-label">Message For Owner</span>
            <div className="form-shell" style={{ alignItems: 'flex-start', paddingTop: '0.6rem', paddingBottom: '0.6rem' }}>
              <textarea
                className="input-plain"
                rows={4}
                value={form.message}
                onChange={event => setForm(current => ({ ...current, message: event.target.value }))}
                placeholder="Hi, I need this item for a class project from Monday to Wednesday."
                style={{ resize: 'vertical', minHeight: 96, padding: 0 }}
              />
            </div>
          </label>

          {error && <div className="status-banner status-rose" style={{ fontSize: '0.88rem', color: '#fca5a5' }}>{error}</div>}
          {success && <div className="status-banner status-emerald" style={{ fontSize: '0.88rem', color: '#a7f3d0' }}>{success}</div>}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
            style={{ padding: '0.95rem 1.25rem', fontSize: '0.92rem', fontWeight: 700, color: '#fff', opacity: submitting ? 0.7 : 1 }}
          >
            <CalendarDays size={17} />
            {submitting ? 'Sending Request...' : 'Rent Now'}
          </button>
        </form>
      ) : (
        <div className="status-banner status-amber" style={{ fontSize: '0.9rem', color: '#fde68a' }}>
          {disabledReason}
        </div>
      )}
    </section>
  )
}

function ModalShell({ title, subtitle, onClose, children }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 300,
        background: 'rgba(2,6,23,0.8)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
      }}
    >
      <div
        className="dashboard-card"
        onClick={event => event.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 640,
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '1.5rem',
          borderRadius: '32px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h2 className="brand-font" style={{ fontSize: '1.7rem', fontWeight: 900, color: '#fff' }}>{title}</h2>
            {subtitle && <p style={{ marginTop: '0.35rem', fontSize: '0.92rem', color: 'var(--muted)' }}>{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              width: 40,
              height: 40,
              borderRadius: '14px',
              border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(255,255,255,0.05)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function ItemDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [rental, setRental] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activePhotoIndex, setActivePhotoIndex] = useState(0)
  const [ownerMessage, setOwnerMessage] = useState('')
  const [messageError, setMessageError] = useState('')
  const [showRentModal, setShowRentModal] = useState(false)
  const [showChatModal, setShowChatModal] = useState(false)

  useEffect(() => {
    let mounted = true

    async function loadRental() {
      setLoading(true)
      setError('')
      try {
        const data = await api.get(`/rentals/${id}`)
        if (!mounted) return
        setRental(data.rental)
        setActivePhotoIndex(0)
      } catch (err) {
        if (!mounted) return
        setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadRental()

    return () => {
      mounted = false
    }
  }, [id])

  function handleChatWithOwner() {
    if (!rental?.owner?.email) {
      setMessageError('Owner contact is not available for this item yet.')
      return
    }

    const trimmed = ownerMessage.trim()
    const subject = encodeURIComponent(`Rentify enquiry: ${rental.title}`)
    const body = encodeURIComponent(
      trimmed || `Hi ${rental.owner.name || 'there'}, I am interested in renting "${rental.title}".`
    )

    setMessageError('')
    window.location.href = `mailto:${rental.owner.email}?subject=${subject}&body=${body}`
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', color: 'var(--muted)' }}>
        Loading rental details...
      </div>
    )
  }

  if (error || !rental) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem' }}>
        <div className="dashboard-card" style={{ width: '100%', maxWidth: 520, padding: '2rem' }}>
          <h1 className="brand-font" style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff' }}>Item not available</h1>
          <p style={{ marginTop: '0.75rem', color: 'var(--muted)' }}>{error || 'We could not load this listing.'}</p>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => navigate('/dashboard')} className="btn-primary" style={{ padding: '0.85rem 1.2rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>
              Back to dashboard
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary" style={{ padding: '0.85rem 1.2rem', fontSize: '0.9rem', fontWeight: 700 }}>
              Go back
            </button>
          </div>
        </div>
      </div>
    )
  }

  const isOwner = user?.id === rental.owner?._id
  const isVerifiedUser = user?.isVerified && user?.verificationStatus === 'verified'
  const bookingDisabled = isOwner || !isVerifiedUser || rental.status !== 'active'
  const bookingDisabledReason = isOwner
    ? 'This is your own listing, so you cannot rent it from yourself.'
    : !isVerifiedUser
      ? 'Finish your account verification before requesting rentals.'
      : 'This item is not accepting rental requests right now.'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <div className="page-wrap" style={{ paddingBottom: '3rem' }}>
        <nav className="topbar" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.85rem' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div className="brand-badge"><span className="brand-font" style={{ fontSize: '0.9rem', fontWeight: 900, color: '#fff' }}>R</span></div>
            <p className="brand-font" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', lineHeight: 1 }}>Rent<span className="glow-text">ify</span></p>
          </Link>

          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary" style={{ padding: '0.55rem 0.95rem', fontSize: '0.84rem', fontWeight: 700 }}>
            <ArrowLeft size={15} /> Back to listings
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: 'auto' }}>
            <div className="avatar-badge">{ini(user?.name)}</div>
            <button type="button" onClick={() => { logout(); navigate('/login') }} className="btn-secondary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem', fontWeight: 700 }}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </nav>

        <section className="dashboard-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', alignItems: 'start' }}>
            <PhotoStage rental={rental} activeIndex={activePhotoIndex} setActiveIndex={setActivePhotoIndex} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginBottom: '0.85rem' }}>
                  <span className="chip" style={{ color: '#a5b4fc' }}>{rental.category}</span>
                  <span
                    className="chip"
                    style={{
                      color: rental.isAvailable ? '#6ee7b7' : '#fbbf24',
                      borderColor: rental.isAvailable ? 'rgba(16,185,129,0.26)' : 'rgba(245,158,11,0.26)',
                    }}
                  >
                    {rental.isAvailable ? 'Available' : 'Owner paused quick-booking'}
                  </span>
                </div>

                <h1 className="brand-font" style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 900, color: '#fff', lineHeight: 1.02 }}>
                  {rental.title}
                </h1>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', marginTop: '1rem' }}>
                  <span className="brand-font" style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff' }}>Rs. {rental.pricePerDay}</span>
                  <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>/ day</span>
                </div>

                <p style={{ marginTop: '1rem', fontSize: '0.96rem', lineHeight: 1.8, color: '#cbd5e1' }}>
                  {rental.description || 'The owner has not added extra item notes yet.'}
                </p>

                <div style={{ marginTop: '1.1rem', display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))' }}>
                  <div className="info-card" style={{ padding: '0.95rem 1rem' }}>
                    <p style={{ fontSize: '0.72rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#67e8f9' }}>Listed</p>
                    <p style={{ marginTop: '0.35rem', color: '#fff', fontWeight: 700 }}>{formatDate(rental.createdAt)}</p>
                  </div>
                  <div className="info-card" style={{ padding: '0.95rem 1rem' }}>
                    <p style={{ fontSize: '0.72rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#67e8f9' }}>Campus</p>
                    <p style={{ marginTop: '0.35rem', color: '#fff', fontWeight: 700 }}>{rental.campusDomain || rental.owner?.campusDomain || 'Verified campus user'}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowRentModal(true)}
                    className="btn-primary"
                    style={{ padding: '0.9rem 1.25rem', fontSize: '0.92rem', fontWeight: 700, color: '#fff' }}
                  >
                    <Package size={17} /> Rent Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChatModal(true)}
                    className="btn-secondary"
                    style={{ padding: '0.9rem 1.25rem', fontSize: '0.92rem', fontWeight: 700 }}
                  >
                    <MessageCircle size={17} /> Chat with Owner
                  </button>
                </div>
              </div>

              <div className="dashboard-card" style={{ padding: '1.25rem 1.35rem' }}>
                <p className="eyebrow" style={{ color: '#a5b4fc' }}>Owner</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem', marginTop: '0.8rem' }}>
                  <div className="avatar-badge" style={{ width: 52, height: 52, fontSize: '1rem' }}>{ini(rental.owner?.name)}</div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>{rental.owner?.name || 'Campus owner'}</p>
                    <p style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>{rental.owner?.email || 'Email hidden'}</p>
                  </div>
                </div>

                <div style={{ marginTop: '1rem', display: 'grid', gap: '0.75rem' }}>
                  <div className="info-card" style={{ padding: '0.95rem 1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <CircleUserRound size={18} style={{ color: '#67e8f9', flexShrink: 0 }} />
                    <div>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Owner status</p>
                      <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>Verified campus member</p>
                    </div>
                  </div>
                  <div className="info-card" style={{ padding: '0.95rem 1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <Mail size={18} style={{ color: '#67e8f9', flexShrink: 0 }} />
                    <div>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Best contact</p>
                      <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>{rental.owner?.email || 'Not shared yet'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {showRentModal && (
        <ModalShell
          title="Rent Now"
          subtitle={`Send a rental request for ${rental.title}.`}
          onClose={() => setShowRentModal(false)}
        >
          <BookingCard
            rental={rental}
            disabled={bookingDisabled}
            disabledReason={bookingDisabledReason}
            onBooked={() => setShowRentModal(false)}
          />
        </ModalShell>
      )}

      {showChatModal && (
        <ModalShell
          title="Chat with Owner"
          subtitle="Write your message and we will open your email app with it ready to send."
          onClose={() => setShowChatModal(false)}
        >
          <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="info-card" style={{ padding: '1rem 1.1rem' }}>
              <p style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.16em', color: '#67e8f9' }}>Owner email</p>
              <p style={{ marginTop: '0.4rem', fontSize: '0.96rem', fontWeight: 700, color: '#fff' }}>{rental.owner?.email || 'Not available'}</p>
            </div>

            <label style={{ display: 'block' }}>
              <span className="form-label">Your Message</span>
              <div className="form-shell" style={{ alignItems: 'flex-start', paddingTop: '0.6rem', paddingBottom: '0.6rem' }}>
                <textarea
                  className="input-plain"
                  rows={6}
                  value={ownerMessage}
                  onChange={event => setOwnerMessage(event.target.value)}
                  placeholder={`Hi ${rental.owner?.name || 'there'}, is this item available for pickup this week?`}
                  style={{ resize: 'vertical', minHeight: 132, padding: 0 }}
                />
              </div>
            </label>

            {messageError && <div className="status-banner status-rose" style={{ fontSize: '0.88rem', color: '#fca5a5' }}>{messageError}</div>}

            <button
              type="button"
              onClick={handleChatWithOwner}
              disabled={isOwner}
              className="btn-secondary"
              style={{ padding: '0.95rem 1.25rem', fontSize: '0.92rem', fontWeight: 700, opacity: isOwner ? 0.6 : 1 }}
            >
              <Mail size={17} />
              {isOwner ? 'This is your listing' : 'Chat with Owner'}
            </button>
          </section>
        </ModalShell>
      )}
    </div>
  )
}
